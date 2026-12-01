// Supabase Edge Function: ai-assistant
// Keeps secret AI API keys strictly server-side and queries real tenant business data via RLS.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), { status: 401, headers: corsHeaders });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const { businessId, prompt, language = 'en' } = await req.json();

    // Fetch live business metrics scoped by RLS
    const [ordersRes, expensesRes, productsRes, customersRes] = await Promise.all([
      supabase.from('orders').select('total_amount, paid_amount, balance_amount, status, order_date').eq('business_id', businessId),
      supabase.from('expenses').select('amount, category_name, expense_date').eq('business_id', businessId),
      supabase.from('products').select('id, name, min_stock_level, inventory(current_stock)').eq('business_id', businessId),
      supabase.from('customers').select('name, outstanding_balance').eq('business_id', businessId).gt('outstanding_balance', 0),
    ]);

    const orders = (ordersRes.data ?? []).filter((o) => o.status !== 'cancelled');
    const totalSales = orders.reduce((s, o) => s + Number(o.total_amount || 0), 0);
    const collected = orders.reduce((s, o) => s + Number(o.paid_amount || 0), 0);
    const outstanding = orders.reduce((s, o) => s + Number(o.balance_amount || 0), 0);
    const totalExpenses = (expensesRes.data ?? []).reduce((s, e) => s + Number(e.amount || 0), 0);
    const lowStock = (productsRes.data ?? []).filter((p: any) => {
      const stk = p.inventory?.[0]?.current_stock ?? 0;
      return stk <= Number(p.min_stock_level || 0);
    });

    const contextSummary = {
      totalSales,
      collectedCash: collected,
      customerOutstanding: outstanding,
      totalExpenses,
      netProfitEstimate: collected - totalExpenses,
      lowStockItems: lowStock.map((p: any) => p.name),
      topPendingCustomers: (customersRes.data ?? []).slice(0, 5),
    };

    const geminiKey = Deno.env.get('GEMINI_API_KEY');
    if (!geminiKey) {
      return new Response(JSON.stringify({
        reply: language === 'ta'
          ? `உங்கள் நேரடி வணிகத் தரவு: மொத்த விற்பனை ₹${totalSales.toLocaleString()}, வசூல் ₹${collected.toLocaleString()}, நிலுவை ₹${outstanding.toLocaleString()}, செலவு ₹${totalExpenses.toLocaleString()}. குறைந்த இருப்பு: ${lowStock.length} பொருட்கள்.`
          : `Live Business Snapshot: Total Sales ₹${totalSales.toLocaleString()}, Collected ₹${collected.toLocaleString()}, Outstanding ₹${outstanding.toLocaleString()}, Expenses ₹${totalExpenses.toLocaleString()}. Low-stock items: ${lowStock.length}.`,
        metrics: contextSummary,
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const aiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          role: 'user',
          parts: [{
            text: `You are DO EASY AI Business Assistant. Answer in ${language === 'ta' ? 'Tamil' : 'English'} using ONLY these live database metrics: ${JSON.stringify(contextSummary)}. User question: ${prompt}`
          }]
        }]
      })
    });
    const aiData = await aiRes.json();
    const reply = aiData?.candidates?.[0]?.content?.parts?.[0]?.text ?? 'Unable to generate insight.';

    return new Response(JSON.stringify({ reply, metrics: contextSummary }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: corsHeaders });
  }
});

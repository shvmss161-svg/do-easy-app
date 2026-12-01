import { supabase } from '../lib/supabase';
import type { Business, Customer, Expense, Order, Product } from '../types/database';

export const businessApi = {
  async listBusinesses(): Promise<Business[]> {
    const { data, error } = await supabase.from('businesses').select('*').order('created_at', { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  async createBusiness(name: string, industryType: string, ownerId: string): Promise<Business> {
    const { data, error } = await supabase
      .from('businesses')
      .insert({ name, industry_type: industryType, owner_id: ownerId })
      .select()
      .single();
    if (error) throw error;
    await supabase.from('business_members').insert({ business_id: data.id, user_id: ownerId, role: 'owner' });
    return data;
  },

  async listCustomers(businessId: string): Promise<Customer[]> {
    const { data, error } = await supabase.from('customers').select('*').eq('business_id', businessId).order('name');
    if (error) throw error;
    return data ?? [];
  },

  async createCustomer(customer: Omit<Customer, 'id' | 'total_purchases' | 'outstanding_balance'>) {
    const { data, error } = await supabase.from('customers').insert(customer).select().single();
    if (error) throw error;
    return data;
  },

  async listProducts(businessId: string): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*, inventory(current_stock)')
      .eq('business_id', businessId)
      .order('name');
    if (error) throw error;
    return (data ?? []).map((p: any) => ({
      ...p,
      current_stock: p.inventory?.[0]?.current_stock ?? 0,
    }));
  },

  async listOrders(businessId: string): Promise<Order[]> {
    const { data, error } = await supabase.from('orders').select('*').eq('business_id', businessId).order('order_date', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async createOrderAtomic(payload: {
    businessId: string;
    customerId: string | null;
    orderNumber: string;
    discount: number;
    transport: number;
    paidAmount: number;
    paymentMethod: string;
    status: string;
    notes: string;
    items: Array<{ product_id: string; product_name: string; quantity: number; unit_price: number; gst_rate: number }>;
  }) {
    const { data, error } = await supabase.rpc('create_order_atomic', {
      p_business_id: payload.businessId,
      p_customer_id: payload.customerId,
      p_order_number: payload.orderNumber,
      p_discount: payload.discount,
      p_transport: payload.transport,
      p_paid_amount: payload.paidAmount,
      p_payment_method: payload.paymentMethod,
      p_status: payload.status,
      p_notes: payload.notes,
      p_items: payload.items,
    });
    if (error) throw error;
    return data as string;
  },

  async cancelOrderAtomic(orderId: string) {
    const { error } = await supabase.rpc('cancel_order_atomic', { p_order_id: orderId });
    if (error) throw error;
  },

  async listExpenses(businessId: string): Promise<Expense[]> {
    const { data, error } = await supabase.from('expenses').select('*').eq('business_id', businessId).order('expense_date', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async askAiAssistant(businessId: string, prompt: string, language: 'en' | 'ta') {
    const { data, error } = await supabase.functions.invoke('ai-assistant', {
      body: { businessId, prompt, language },
    });
    if (error) throw error;
    return data as { reply: string; metrics: Record<string, unknown> };
  },
};

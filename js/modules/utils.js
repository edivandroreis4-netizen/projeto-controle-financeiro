export const currency = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
export const formatCurrency = value => currency.format(Number(value) || 0);
export const uid = () => crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
export const categories = {
  salary:'Salário', extra:'Receita extra', fixed:'Despesa fixa', variable:'Despesa variável', leisure:'Lazer', investment:'Investimento'
};
export const typeLabels = { income:'Receita', expense:'Despesa', investment:'Investimento' };
export const monthKey = date => dayjs(date).format('YYYY-MM');
export const safeText = value => String(value ?? '').replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));

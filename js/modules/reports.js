import { formatCurrency, categories, typeLabels } from './utils.js';
export function exportPdf({transactions,month,totalIncome,totalExpense,totalInvestments,balance}){
  const { jsPDF } = window.jspdf;
  const doc=new jsPDF();
  const title=`Relatório Financeiro - ${dayjs(month+'-01').format('MMMM [de] YYYY')}`;
  doc.setFontSize(18); doc.text(title,14,18);
  doc.setFontSize(10); doc.text('Finanças Edi • Desenvolvido por Edivandro Lima',14,25);
  doc.setFontSize(12); let y=38;
  [['Receitas',totalIncome],['Despesas',totalExpense],['Investimentos',totalInvestments],['Saldo',balance]].forEach(([label,val])=>{doc.text(`${label}: ${formatCurrency(val)}`,14,y);y+=8;});
  y+=5; doc.setFontSize(14); doc.text('Transações do período',14,y); y+=8; doc.setFontSize(9);
  transactions.forEach(t=>{ if(y>280){doc.addPage();y=18;} const line=`${dayjs(t.date).format('DD/MM/YYYY')} | ${t.description} | ${categories[t.category]||t.category} | ${typeLabels[t.type]} | ${formatCurrency(t.value)}`; doc.text(line.slice(0,110),14,y); y+=6; });
  if(!transactions.length) doc.text('Nenhuma transação no período.',14,y);
  doc.save(`relatorio-financeiro-${month}.pdf`);
}

const plants=[
 {node:'NODE-MH-01',molecule:'Paracetamol',form:'Tablets',cert:'WHO-GMP / Schedule M',moq:'50,000'},
 {node:'NODE-TS-02',molecule:'Metformin',form:'Tablets',cert:'WHO-GMP / Schedule M',moq:'30,000'},
 {node:'NODE-GJ-03',molecule:'Amoxicillin',form:'Oral Suspension',cert:'WHO-GMP / Schedule M',moq:'20,000'}
];
const catalogue=document.querySelector('#catalogue'), dialog=document.querySelector('#rfq'), form=document.querySelector('#form');
let selected=null;
catalogue.innerHTML=plants.map(p=>`<article class="card"><span class="node">${p.node}</span><h2>${p.molecule}</h2><p>Dosage Form: ${p.form}</p><p>Certification: ${p.cert}</p><p>MOQ: ${p.moq}</p><button class="cta" data-node="${p.node}">Request Quote</button></article>`).join('');
catalogue.addEventListener('click',e=>{const b=e.target.closest('button[data-node]');if(!b)return;selected=plants.find(p=>p.node===b.dataset.node);document.querySelector('#node').textContent=selected.node+' · '+selected.molecule;document.querySelector('#status').textContent='';dialog.showModal()});
document.querySelector('#close').onclick=()=>dialog.close();
form.addEventListener('submit',e=>{e.preventDefault();const item={buyerName:form.buyer.value.trim(),email:form.email.value.trim(),targetQuantity:Number(form.qty.value),nodeId:selected.node,molecule:selected.molecule,createdAt:new Date().toISOString()};const all=JSON.parse(localStorage.getItem('jollyrx_demo_rfqs')||'[]');all.push(item);localStorage.setItem('jollyrx_demo_rfqs',JSON.stringify(all));document.querySelector('#status').textContent='Demo RFQ saved locally for '+item.nodeId+'. Connect the Zoho proxy for Creator logging.';form.reset()});

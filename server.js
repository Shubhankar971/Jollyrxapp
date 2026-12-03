const express = require('express');
const helmet = require('helmet');

const app = express();
app.use(helmet());
app.use(express.json({limit:'10kb'}));

const CATALOGUE = {
  'NODE-MH-01': { molecule:'Paracetamol' },
  'NODE-TS-02': { molecule:'Metformin' },
  'NODE-GJ-03': { molecule:'Amoxicillin' }
};

app.get('/health', (_req,res) => res.json({ok:true, service:'JollyRx RFQ proxy'}));

app.post('/api/rfq', async (req,res) => {
  const {buyerName,email,targetQuantity,nodeId} = req.body || {};
  const node = CATALOGUE[nodeId];
  if (typeof buyerName !== 'string' || buyerName.trim().length < 2 || buyerName.length > 100)
    return res.status(400).json({error:'Enter a valid buyer name.'});
  if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({error:'Enter a valid email address.'});
  if (!Number.isSafeInteger(Number(targetQuantity)) || Number(targetQuantity) < 1)
    return res.status(400).json({error:'Target quantity must be a positive whole number.'});
  if (!node) return res.status(400).json({error:'Unknown masked node ID.'});

  const required = ['ZOHO_CREATOR_API_BASE','ZOHO_CREATOR_OWNER','ZOHO_CREATOR_APP','ZOHO_CREATOR_FORM','ZOHO_ACCESS_TOKEN'];
  if (required.some(k => !process.env[k])) return res.status(503).json({error:'Zoho Creator integration is not configured.'});

  const record = {
    Buyer_Name: buyerName.trim(),
    Buyer_Email: email.trim(),
    Target_Quantity: Number(targetQuantity),
    Node_ID: nodeId,
    Molecule: node.molecule,
    RFQ_Status: 'New'
  };
  const url = `${process.env.ZOHO_CREATOR_API_BASE}/creator/v2.1/data/${encodeURIComponent(process.env.ZOHO_CREATOR_OWNER)}/${encodeURIComponent(process.env.ZOHO_CREATOR_APP)}/form/${encodeURIComponent(process.env.ZOHO_CREATOR_FORM)}`;
  try {
    const response = await fetch(url, {
      method:'POST',
      headers:{
        'Authorization':`Zoho-oauthtoken ${process.env.ZOHO_ACCESS_TOKEN}`,
        'Content-Type':'application/json'
      },
      body:JSON.stringify({data:record})
    });
    const body = await response.json();
    if (!response.ok || (body.code && body.code !== 3000)) {
      console.error('Creator API rejected RFQ:', body);
      return res.status(502).json({error:'Zoho Creator did not accept the RFQ.'});
    }
    return res.status(201).json({ok:true, message:'RFQ recorded', nodeId});
  } catch (err) {
    console.error('Creator API error:', err.message);
    return res.status(502).json({error:'Unable to reach Zoho Creator.'});
  }
});

const port = process.env.PORT || 8080;
app.listen(port, () => console.log(`JollyRx proxy listening on ${port}`));

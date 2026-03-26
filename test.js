const axios = require('axios');
const FormData = require('form-data');

async function test() {
  const form = new FormData();
  form.append('content', "User logged in with password=secret! Here is my api_key=AKIA1234567890ABCDEF");
  form.append('input_type', 'text');
  form.append('options', JSON.stringify({mask:true, block_high_risk:false, log_analysis: false}));

  try {
    const res = await axios.post("http://localhost:5000/analyze", form, { headers: form.getHeaders() });
    console.log(JSON.stringify(res.data, null, 2));
  } catch(e) { console.error(e.message); }
}
test();

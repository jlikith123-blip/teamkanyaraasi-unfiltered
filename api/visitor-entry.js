
import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, deviceInfo } = req.body || {};

    if (!name || typeof name !== 'string') {
      return res.status(400).json({ error: 'Name is required' });
    }

    const forwardedFor = req.headers['x-forwarded-for'];
    const ipAddress = forwardedFor
      ? forwardedFor.split(',')[0].trim()
      : req.headers['x-real-ip'] || null;

    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    const { error } = await supabase
      .from('visitor_entries')
      .insert([{
        name: name.trim(),
        device_info: deviceInfo || null,
        ip_address: ipAddress
      }]);

    if (error) {
      console.error(error);
      return res.status(500).json({ error: 'Database error' });
    }

    return res.status(200).json({ success: true });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
}

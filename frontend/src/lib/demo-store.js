import { mkdir, readFile, writeFile, link, unlink } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID, randomInt } from 'node:crypto';

const root = () => process.env.DEMO_DATA_DIR || path.join(process.cwd(), '.demo-data');
export const demoEnabled = () => !process.env.BACKEND_URL && !process.env.NEXT_PUBLIC_API_BASE_URL;
function invalid(message) { const error = new Error(message); error.status = 400; throw error; }
export async function submitDemo(form) {
  const image = form.get('image');
  const audio = form.get('audio');
  const lat = Number(form.get('lat')), lng = Number(form.get('lng'));
  if (!form.get('lat') || !form.get('lng') || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat)>90 || Math.abs(lng)>180) invalid('Valid location coordinates are required.');
  if (!image || typeof image === 'string' || !['image/jpeg','image/png','image/webp'].includes(image.type) || !image.size || image.size>10*1024*1024) invalid('Upload a JPG, PNG or WebP photo up to 10 MB.');
  if (audio && (typeof audio === 'string' || !audio.type.startsWith('audio/') || !audio.size || audio.size>15*1024*1024)) invalid('Voice note must be audio, up to 15 MB.');
  const text = String(form.get('text') || '').trim();
  if (text.length>10000) invalid('Description must be at most 10,000 characters.');
  await mkdir(root(), { recursive: true });
  async function save(file) {
    if (!file) return null;
    const id = randomUUID();
    await writeFile(path.join(root(), id+'.json'), JSON.stringify({type:file.type, data:Buffer.from(await file.arrayBuffer()).toString('base64')}), {flag:'wx'});
    return '/api/demo-media/'+id;
  }
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const newId = () => 'RIF-' + Array.from({length:6}, () => alphabet[randomInt(alphabet.length)]).join('');
  const tracking_id = newId();
  const now = new Date().toISOString();
  const data = { tracking_id, demo_mode:true, status:'pending', category:'other', severity:'medium', department:'other', is_urgent:false, is_merged:false, report_count:1, parent_id:null, parent_tracking_id:null, summary:text || 'Infrastructure issue reported (local demo)', raw_text:text, user_message:text, original_text_english:text, transcript:null, ai_decision:'Local demo: no AI assessment performed.', image_url:await save(image), audio_url:await save(audio), lat,lng,created_at:now,updated_at:now,acknowledged_at:null,resolved_at:null,history:[{old_status:null,new_status:'pending',changed_by:'local demo',changed_at:now}],sub_complaints:[] };
  // Publish atomically and retry collisions without overwriting an existing report.
  const temporary = path.join(root(), randomUUID()+'.tmp');
  try {
    for (;;) {
      await writeFile(temporary, JSON.stringify(data));
      try {
        await link(temporary, path.join(root(), data.tracking_id+'.json'));
        break;
      } catch (error) {
        if (error.code !== 'EEXIST') throw error;
        data.tracking_id = newId();
      }
    }
  } finally { await unlink(temporary).catch(() => {}); }
  return data;
}
export async function trackDemo(id) {
  if (!/^(?:RIF-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}|AWA-[A-F0-9]{32})$/.test(id)) return null;
  try { return JSON.parse(await readFile(path.join(root(),id+'.json'),'utf8')); } catch(e) { if(e.code==='ENOENT') return null; throw e; }
}
export async function readMedia(id) {
  if (!/^[a-f0-9-]{36}$/.test(id)) return null;
  try { return JSON.parse(await readFile(path.join(root(),id+'.json'),'utf8')); } catch(e) { if(e.code==='ENOENT') return null; throw e; }
}

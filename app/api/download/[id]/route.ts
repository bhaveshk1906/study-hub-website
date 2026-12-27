import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { getById, hasSupabase, serviceClient } from '@/lib/data';
import { SITE } from '@/lib/site';

// Visitors never get a permanent file URL: every request makes a 60-second signed link.
// This is also where downloads are counted and your PDF watermark is stamped.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const inline = new URL(req.url).searchParams.get('inline') === '1';
  const r = await getById(id);
  if (!r) return new Response('Not found', { status: 404 });

  if (r.external_url) return Response.redirect(r.external_url, 302);
  if (!hasSupabase || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return new Response(`Demo mode: "${r.title}" has no real file yet. Connect Supabase and upload it from /admin.`, {
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  }
  if (!r.file_path) return new Response('No file attached', { status: 404 });

  const sb = serviceClient();
  const name = r.file_path.split('/').pop() ?? 'download';
  const stamp = r.watermark && r.kind === 'pdf';
  const { data, error } = await sb.storage.from('resources').createSignedUrl(r.file_path, 60, inline || stamp ? undefined : { download: name });
  if (error || !data) return new Response('Could not prepare file', { status: 500 });
  if (!inline) await sb.rpc('track_event', { p_id: r.id, p_kind: 'download' });

  if (!stamp) return Response.redirect(data.signedUrl, 302);

  try {
    const bytes = await (await fetch(data.signedUrl)).arrayBuffer();
    const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const text = `© ${SITE.year} ${SITE.owner} · ${SITE.name} · personal study use only`;
    for (const page of pdf.getPages()) {
      page.drawText(text, { x: 24, y: 12, size: 8, font, color: rgb(0.45, 0.45, 0.5), opacity: 0.85 });
    }
    const out = await pdf.save();
    return new Response(out as BodyInit, {
      headers: { 'content-type': 'application/pdf', 'content-disposition': `${inline ? 'inline' : 'attachment'}; filename="${name}"`, 'cache-control': 'private, no-store' },
    });
  } catch {
    return Response.redirect(data.signedUrl, 302); // unreadable PDF: serve it unstamped rather than fail
  }
}

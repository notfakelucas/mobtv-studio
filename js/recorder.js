// In-browser video export via MediaRecorder + canvas.captureStream. $0, zero deps.
// Tries MP4 (Safari / newer Chromium) then falls back to WebM.

function pickMime(){
  const prefs=[
    'video/mp4;codecs=avc1.42E01E',
    'video/mp4',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm'
  ];
  for(const m of prefs){ if(window.MediaRecorder && MediaRecorder.isTypeSupported(m)) return m; }
  return 'video/webm';
}

export function exportSupported(){ return !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream); }

/**
 * Record the player for its style duration.
 * @param {ReelPlayer} player
 * @param {(0..1)=>void} onProgress
 * @returns {Promise<{blob, ext, mime}>}
 */
export function recordReel(player, onProgress){
  return new Promise((resolve,reject)=>{
    if(!exportSupported()){ reject(new Error('Seu navegador não suporta gravação de canvas. Use Chrome/Edge/Safari atual.')); return; }
    const fps=30;
    const stream=player.canvas.captureStream(fps);
    const mime=pickMime();
    const ext=mime.includes('mp4')?'mp4':'webm';
    let rec;
    try{ rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:8_000_000}); }
    catch(e){ rec=new MediaRecorder(stream); }
    const chunks=[];
    rec.ondataavailable=e=>{ if(e.data&&e.data.size) chunks.push(e.data); };
    rec.onerror=e=>reject(e.error||new Error('Erro na gravação'));
    rec.onstop=()=>{ const blob=new Blob(chunks,{type:mime}); resolve({blob,ext,mime}); };

    player.stop();
    const duration=player.duration;
    const start=performance.now();
    rec.start();
    const tick=now=>{
      const el=now-start;
      const p=Math.min(1, el/duration);
      player.renderProgress(p);
      onProgress && onProgress(p);
      if(el<duration){ requestAnimationFrame(tick); }
      else { setTimeout(()=>{ try{rec.stop();}catch(_){} stream.getTracks().forEach(t=>t.stop()); }, 120); }
    };
    requestAnimationFrame(tick);
  });
}

export function downloadBlob(blob, filename){
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url; a.download=filename;
  document.body.appendChild(a); a.click();
  setTimeout(()=>{ URL.revokeObjectURL(url); a.remove(); }, 400);
}

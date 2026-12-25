(()=>{
 const videos=document.querySelectorAll('.reels video')
 for(const video of videos)video.addEventListener('play',()=>{
  for(const other of videos)if(other!==video&&!other.paused)other.pause()
 })
})()

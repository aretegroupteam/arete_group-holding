// Keep every destination available without a graphics context.
export function showDirectory(){
 const list=document.createElement('div')
 list.className='directory'
 for(const link of document.querySelectorAll('#links a')){
   const item=link.cloneNode(true)
   list.append(item)
 }
 document.querySelector('#verticais').append(list)
}

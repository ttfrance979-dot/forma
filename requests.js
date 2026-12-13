(()=>{
const box=document.createElement('dialog')
box.className='request'
box.setAttribute('aria-labelledby','requestTitle')
document.body.append(box)
const get=q=>box.querySelector(q)
function show(title,html){
 box.innerHTML='<div class="reqhead"><h2 id="requestTitle"></h2><button type="button" class="reqclose" aria-label="Închide">×</button></div>'+html
 get('h2').textContent=title
 get('.reqclose').onclick=()=>box.close()
 if(!box.open)box.showModal()
 box.scrollTop=0
}
window.askForma=(design,service)=>{
 show('Cere o ofertă',`<form class="reqform">
 <details><summary>Proiectul ales</summary><p class="chosen"></p></details>
 <label>Ce te interesează?<select name="service"><option>Bucătărie la comandă</option><option>Proiectare 3D</option><option>Insulă de bucătărie</option><option>Măsurători</option><option>Consultanță pentru finisaje</option></select></label>
 <div class="reqrow"><label>Nume<input name="name" autocomplete="name" required minlength="2" maxlength="70"></label><label>Telefon<input type="tel" name="phone" autocomplete="tel" placeholder="+373 69 123 456" inputmode="tel" required maxlength="24"></label></div>
 <label>Localitate (opțional)<input name="town" autocomplete="address-level2" maxlength="80"></label>
 <label>Detalii (opțional)<textarea rows="3" maxlength="1200" name="message" placeholder="Dimensiuni, buget sau întrebări despre proiect"></textarea></label>
 <small>Pregătești cererea pe dispozitivul tău. Alege apoi cui o trimiți sau descarcă o copie. Nu se trimite automat.</small>
 <p class="err" role="alert"></p><button class="send">Pregătește cererea</button></form>`)
 get('.chosen').textContent=design
 const form=get('form'),f=form.elements
 if(service)f.service.value=service
 form.oninput=e=>e.target.setCustomValidity('')
 f.phone.onblur=()=>{
 const d=f.phone.value.replace(/[ ()-]/g,'')
 const match=d.match(/^(?:\+?373|0)?([67]\d)(\d{3})(\d{3})$/)
 if(match)f.phone.value='+373 '+match.slice(1).join(' ')
 }
 form.onsubmit=async e=>{
 e.preventDefault()
 if(f.name.value.trim().length<2){f.name.setCustomValidity('Introdu numele tău.');return form.reportValidity()}
 if(/^(\d)\1+$/.test(f.phone.value.replace(/\D/g,''))||!/^\+?[\d ()-]+$/.test(f.phone.value.trim())||!/^\d{8,15}$/.test(f.phone.value.replace(/\D/g,''))){f.phone.setCustomValidity('Introdu un număr cu 8–15 cifre.');return form.reportValidity()}
 const data=new FormData(form)
 const text=['FORMA · Cerere de ofertă',data.get('service'),design,'Nume: '+data.get('name'),'Telefon: '+data.get('phone'),data.get('town'),data.get('message')].filter(Boolean).join('\n')
 show('Cererea ta','<p style="white-space:pre-wrap;overflow-wrap:anywhere"></p><div class="reqform"><button class="send share">Distribuie</button><button class="send download">Descarcă cererea</button><small>Tu alegi destinatarul. Descărcarea nu trimite cererea.</small></div>')
 get('p').textContent=text
 const share=get('.share')
 if(!navigator.share)share.textContent='Copiază cererea'
 share.onclick=async()=>{
 try{
 if(navigator.share)await navigator.share({title:'FORMA',text})
 else{await navigator.clipboard.writeText(text);share.textContent='Cerere copiată'}
 }catch(err){if(err.name!=='AbortError')share.textContent='Folosește descărcarea'}
 }
 get('.download').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}))
 a.download='Cerere-FORMA.txt'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 }
}
})()

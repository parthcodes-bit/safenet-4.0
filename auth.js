(() => {
  const $ = id => document.getElementById(id);
  const loginForm = $('login-form'), registerForm = $('register-form');
  const errorBox = $('auth-error');
  let mode = 'login', client = null, currentUser = null;
  const STORE_KEYS = ['safenet_contacts','safenet_schedule','safenet_profile','safenet_theme'];
  function showError(message) { errorBox.textContent = message; errorBox.classList.add('show'); }
  function clearError() { errorBox.textContent = ''; errorBox.classList.remove('show'); }
  function setMode(next) {
    mode = next; clearError();
    loginForm.hidden = mode !== 'login'; registerForm.hidden = mode !== 'register';
    $('tab-login').classList.toggle('active', mode === 'login'); $('tab-register').classList.toggle('active', mode === 'register');
    $('auth-title').textContent = mode === 'login' ? 'Welcome back' : 'Create your account';
    $('auth-subtitle').textContent = mode === 'login' ? 'Sign in to continue to your safety dashboard.' : 'Set up your private SafeNet account.';
  }
  $('tab-login').addEventListener('click', () => setMode('login'));
  $('tab-register').addEventListener('click', () => setMode('register'));
  function configReady() {
    const c = window.SAFENET_CONFIG || {};
    return c.supabaseUrl?.startsWith('https://') && !c.supabaseUrl.includes('YOUR-PROJECT') && c.supabaseAnonKey && !c.supabaseAnonKey.includes('YOUR_');
  }
  async function syncFromCloud() {
    if (!currentUser) return;
    const { data, error } = await client.from('user_data').select('data').eq('user_id', currentUser.id).maybeSingle();
    if (error) throw error;
    if (data?.data) for (const key of STORE_KEYS) if (Object.hasOwn(data.data,key)) localStorage.setItem(key, JSON.stringify(data.data[key]));
    await saveCloudData();
  }
  let saveTimer;
  async function saveCloudData() {
    if (!client || !currentUser) return;
    const data = {};
    for (const key of STORE_KEYS) { try { const raw=localStorage.getItem(key); if(raw!==null) data[key]=JSON.parse(raw); } catch {} }
    const { error } = await client.from('user_data').upsert({user_id:currentUser.id,data,updated_at:new Date().toISOString()},{onConflict:'user_id'});
    if (error) console.error('SafeNet cloud sync:', error.message);
  }
  window.addEventListener('safenet:datachange', () => { clearTimeout(saveTimer); saveTimer=setTimeout(saveCloudData,500); });
  async function enterApp(user) {
    currentUser=user; document.body.classList.add('authenticated');
    const name = user.user_metadata?.full_name || user.email?.split('@')[0] || 'My Account';
    const sideName=$('side-name'); if(sideName) sideName.textContent=name;
    const avatar=$('side-avatar'); if(avatar) avatar.textContent=name.trim().charAt(0).toUpperCase();
    const profileName=document.querySelector('#profile-form [name="name"]');
    const profileEmail=document.querySelector('#profile-form [name="email"]');
    if(profileName && !profileName.value) profileName.value=name;
    if(profileEmail) profileEmail.value=user.email || '';
    const profileAvatar=$('profile-avatar'); if(profileAvatar) profileAvatar.textContent=name.trim().charAt(0).toUpperCase();
    await syncFromCloud();
    if (typeof window.applyTheme==='function') window.applyTheme(localStorage.getItem('safenet_theme')||'daylight');
    if (typeof window.refreshDashboard==='function') window.refreshDashboard();
    if (typeof window.renderContacts==='function') window.renderContacts();
    if (typeof window.renderSchedule==='function') window.renderSchedule();
  }
  async function init() {
    if (!configReady()) { showError('Cloud setup is not finished. Follow SETUP_GUIDE.md to connect your free Supabase project.'); return; }
    if (!window.supabase?.createClient) { showError('Could not load the authentication service. Check your internet connection and refresh.'); return; }
    client=window.supabase.createClient(window.SAFENET_CONFIG.supabaseUrl,window.SAFENET_CONFIG.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    const {data:{session},error}=await client.auth.getSession();
    if(error) { showError(error.message); return; }
    if(session?.user) { try { await enterApp(session.user); } catch(e) { showError('Signed in, but cloud data could not load: '+e.message); } }
    else document.body.classList.remove('authenticated');
    client.auth.onAuthStateChange(async (_event,sessionNow)=>{
      if(sessionNow?.user && !currentUser) { try { await enterApp(sessionNow.user); } catch(e) { showError('Cloud sync error: '+e.message); } }
      if(!sessionNow) { currentUser=null; document.body.classList.remove('authenticated'); }
    });
  }
  loginForm.addEventListener('submit',async e=>{
    e.preventDefault(); clearError(); if(!client) return showError('Cloud setup is not finished. See SETUP_GUIDE.md.');
    const button=loginForm.querySelector('button[type="submit"]'); button.disabled=true; button.textContent='Signing in…';
    try { const {data,error}=await client.auth.signInWithPassword({email:loginForm.email.value.trim(),password:loginForm.password.value}); if(error) throw error; await enterApp(data.user); }
    catch(err){showError(err.message || 'Unable to sign in.');}
    finally{button.disabled=false;button.textContent='Sign in';}
  });
  registerForm.addEventListener('submit',async e=>{
    e.preventDefault(); clearError(); if(!client) return showError('Cloud setup is not finished. See SETUP_GUIDE.md.');
    const password=registerForm.password.value;
    if(password!==registerForm.confirm.value) return showError('The passwords do not match.');
    if(password.length<8) return showError('Use a password with at least 8 characters.');
    const button=registerForm.querySelector('button[type="submit"]'); button.disabled=true; button.textContent='Creating account…';
    try {
      const {data,error}=await client.auth.signUp({email:registerForm.email.value.trim(),password,options:{data:{full_name:registerForm.name.value.trim()}}});
      if(error) throw error;
      if(data.session && data.user) await enterApp(data.user);
      else { showError('Account created. Check your email and confirm your address, then return here to sign in.'); setMode('login'); }
    } catch(err){showError(err.message || 'Unable to create account.');}
    finally{button.disabled=false;button.textContent='Create account';}
  });
  $('logout-button')?.addEventListener('click',async()=>{ if(client) await client.auth.signOut(); currentUser=null; document.body.classList.remove('authenticated'); setMode('login'); loginForm.reset(); });
  window.addEventListener('storage',()=>{});
  init().catch(e=>showError(e.message));
})();

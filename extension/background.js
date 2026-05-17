// background.js
chrome.webNavigation.onCompleted.addListener(async (details) => {
  if (details.frameId === 0) {
    const url = details.url;
    
    // In real app, check cache first
    // Then call our AI App Service
    const checkApi = "YOUR_DEPLOYED_APP_URL/api/analyze";
    
    try {
      const response = await fetch(checkApi, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url })
      });
      const data = await response.json();
      
      if (data.isGame) {
        chrome.scripting.executeScript({
          target: { tabId: details.tabId },
          func: () => {
             document.body.innerHTML = `
               <div style="height:100vh; display:flex; flex-direction:column; align-items:center; justify-content:center; background:#141414; color:white; font-family:sans-serif;">
                 <h1 style="font-size:3rem; margin-bottom:1rem;">SITE BLOCKED BY AI</h1>
                 <p style="opacity:0.7;">Game content detected. Focus mode active.</p>
               </div>
             `;
          }
        });
      }
    } catch (e) {
      console.error("AI Blocker Error:", e);
    }
  }
});

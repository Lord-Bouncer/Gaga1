    function renderActiveView() {
      const rate = renderTopbarAndIdle();
      if(state.activeTab==='home') renderLobby(rate); else if (state.activeTab === 'packs') renderPacksView();
      else if (state.activeTab === 'inventory') { renderFilterChips(); renderInventory(); }
      else if(state.activeTab==='kits')renderKit();else if(state.activeTab==='weapons')renderArsenal();else if (state.activeTab === 'upgrader') updateUpgraderUI();
      else if (state.activeTab === 'battle') renderBattleHub();
      else if(state.activeTab==='guild')paintGuild();
      else if (state.activeTab === 'profile') renderProfileView();
    }

    function switchTab(tab) {
      if (isBusy) return;
      trackRoute(tab)
      if(state.activeTab!==tab){SoundFX.click(); haptic('light')} state.activeTab = tab;
      document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      document.getElementById(`view-${tab}`)?.classList.add('active');
      document.querySelector(`.nav-btn[data-tab="${['upgrader','weapons','kits'].includes(tab)?'inventory':tab}"]`)?.classList.add('active');
      window.scrollTo(0,0); renderActiveView()
      const book=byId('view-'+tab)?.querySelector('.book')
      if(book&&['inventory','weapons','upgrader','kits'].includes(tab)){
        for(const btn of book.children)btn.classList.toggle('kitCurrent',btn.getAttribute('onclick')?.includes("'"+tab+"'"))
        book.scrollLeft=tab==='kits'||tab==='upgrader'?book.scrollWidth:0
      }
      saveState(); syncRoutes(); passportTip();
    }

    function hideModal(id) {
      document.getElementById(id).classList.remove('open')
      if(id==='multiModal'&&pendingSoulDrops.length)offerSouls(pendingSoulDrops.splice(0))
      if(id==='rouletteModal'){
        clearInterval(wheelCountdown)
        document.querySelector(canSpinRoulette()?'.shortcuts button':'.touchHero')?.focus({preventScroll:true})
      }
    }
    async function resetDemo() { if (!await gameQuestionBox('Точно сбросить весь прогресс?')) return; state = defaultState();applySouls();Steel.stop();Steel.sync();initArms(state);state.order=newOrder(); saveState(); showToast('Прогресс сброшен'); currentArenaOpps=[];upgSelectedInputs=[];upgTargetId=null;switchTab('home'); }
    let toastT = null;
    function showToast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2500); }


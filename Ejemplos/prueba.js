     // ============================================================
       // INICIALIZAR GRAMMAR CHECKER CUANDO DOM ESTÉ LISTO
       // ============================================================
       if (document.readyState === 'loading') {
         document.addEventListener('DOMContentLoaded', function() {
           if (window.initGrammarChecker) {
             window.initGrammarChecker();
           }
         })
        else {
           // Ya está cargado
         if (window.initGrammarChecker) {
           window.initGrammarChecker();
         }
       }
    }
      
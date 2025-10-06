 console.log("content.js loaded");

    function getEmailContent(){
        const selectors = [
            '.ltr',
            // '.h7',
            '.a3s.aiL',
            '.gmail_quote',
            '[role="presentation"]'
        ]

        for(const selector of selectors){
            const content = document.querySelector(selector);
            if(content) return content.innerText.trim();
        }
        return '';
    }
    // function findToolbar(){
    //     const selectors = [
    //         '.aDh',
    //         '.btC',
    //         '[role="dialog"]',
    //         '.gU.Up'
    //     ]

    //     for(const selector of selectors){
    //         const toolbar = document.querySelector(selector);
    //         if(toolbar) return toolbar;
    //     }
    //     return null;
    // }
    function findToolbar() {
        const composeWindow = document.querySelector('.aDh'); // outer compose container
        if (!composeWindow) return null;

        // Gmail’s top button toolbar inside compose
        const toolbar = composeWindow.querySelector('.dC'); // class for toolbar buttons
        // fallback if class changes
        return toolbar || composeWindow;
    }


    function createAIButton(){
        const button = document.createElement('div');
        button.className = 'T-I J-J5-Ji aoO v7 T-I-atl L3 ai-reply-button'
        // button.className = 'ai-reply-button';
        button.setAttribute('role', 'button');
        button.style.marginRight = '8px';
        button.innerHTML = 'AI Reply';
        button.setAttribute('data-tooltip', 'Generate AI Reply');
        return button;
    }

    function injectButton(){
        const existingButton = document.querySelector('.ai-reply-button');
        if(existingButton) existingButton.remove();

        const toolbar = findToolbar();
        if(!toolbar) {
            console.log("Toolbar not found");
            return;
        }
        console.log("Toolbar found:");
        const button = createAIButton();
        button.classList.add('ai-reply-button');
        button.addEventListener('click', async()=>{
            try{
                button.innerText = 'Generating...';
                button.disabled = true;
                const emailContent = getEmailContent();
                console.log(emailContent)
                const response = await fetch('http://localhost:8080/api/email/generate',{
                    method: 'POST',
                    headers: {'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        content: emailContent,
                        tone: 'formal'
                     })
                })
                if(!response.ok) throw new Error('Network response was not ok');
                const generatedResponse = await response.text();
                const composeBox = document.querySelector('[role="textbox"], [g_editable="true"]');
                if(composeBox){
                    console.log("compose box found");
                    composeBox.focus();
                    document.execCommand('insertText', false, generatedResponse);
                }else{
                    console.log("Compose box not found");
                }
            }
            catch(e){
                alert("failed to generate reply");
            }finally{
                button.innerHTML = 'AI Reply';
                button.disabled = false;
            }
        });
        toolbar.insertBefore(button, toolbar.firstChild);
    }

 const observer = new MutationObserver((mutations)=>{
    for(const mutation of mutations){
        const addedNodes = Array.from(mutation.addedNodes);
        const hasComposeElements = addedNodes.some(
            node=> node.nodeType === Node.ELEMENT_NODE &&
            (
                node.matches('.aDh, .btC, [role= "dialog"]') || 
                node.querySelector('.aDh, .btC, [role= "dialog"]')
            )
        );
        if(hasComposeElements){
            console.log("Compose window detected!");
            setTimeout(injectButton, 500);
        }
    }
 });

 observer.observe(document.body, {childList: true, subtree: true});
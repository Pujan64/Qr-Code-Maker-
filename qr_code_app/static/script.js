const form = document.getElementById("qrForm");
const qrImage = document.getElementById("qrImage");
const downloadBtn = document.getElementById("downloadBtn");
const result = document.getElementById("result");
const placeholder = document.getElementById("placeholder");

// Add loading state management
let isGenerating = false;
let debounceTimer = null;

// Auto-generate QR code when any input changes
function setupAutoGeneration() {
    const inputs = form.querySelectorAll('input');
    
    inputs.forEach(input => {
        // For text input, generate on paste and input with debounce
        if (input.type === 'text') {
            input.addEventListener('paste', () => {
                setTimeout(() => generateQRCode(), 100); // Small delay to get pasted content
            });
            
            input.addEventListener('input', () => {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    if (input.value.trim()) {
                        generateQRCode();
                    } else {
                        hideQRCode();
                    }
                }, 500); // 500ms debounce
            });
        } else {
            // For other inputs (color, range, number), generate immediately
            input.addEventListener('input', () => {
                const textInput = form.querySelector('input[name="data"]');
                if (textInput.value.trim()) {
                    clearTimeout(debounceTimer);
                    debounceTimer = setTimeout(() => generateQRCode(), 200); // Shorter delay for live preview
                }
            });
        }
    });
}

async function generateQRCode() {
    const textInput = form.querySelector('input[name="data"]');
    
    if (!textInput.value.trim() || isGenerating) {
        return;
    }
    
    isGenerating = true;
    
    try {
        const formData = new FormData(form);
        const response = await fetch("/generate", { 
            method: "POST", 
            body: formData 
        });
        
        if (!response.ok) {
            throw new Error('Failed to generate QR code');
        }
        
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        
        showQRCode(url);
        
    } catch (error) {
        console.error('Error generating QR code:', error);
        showError('Failed to generate QR code');
    } finally {
        isGenerating = false;
    }
}

function showQRCode(url) {
    // Hide placeholder
    placeholder.style.display = 'none';
    
    // Show QR image and download button
    qrImage.src = url;
    qrImage.style.display = 'block';
    downloadBtn.href = url;
    downloadBtn.style.display = 'inline-block';
    
    // Add show animation
    result.classList.add("show");
}

function hideQRCode() {
    // Show placeholder
    placeholder.style.display = 'block';
    
    // Hide QR image and download button
    qrImage.style.display = 'none';
    downloadBtn.style.display = 'none';
    
    // Remove show animation
    result.classList.remove("show");
}

function showError(message) {
    // Simple error handling - you can enhance this
    console.error(message);
}

// Add real-time preview for range inputs with live values
const rangeInputs = document.querySelectorAll('input[type="range"]');
rangeInputs.forEach(input => {
    const updateValue = () => {
        const label = input.parentElement.querySelector('label');
        const originalText = label.textContent.split(' (')[0];
        label.textContent = `${originalText} (${input.value})`;
    };
    
    updateValue();
    input.addEventListener('input', updateValue);
});

// Add smooth focus effects
const inputs = document.querySelectorAll('input');
inputs.forEach(input => {
    input.addEventListener('focus', () => {
        input.parentElement.style.transform = 'translateY(-2px)';
    });
    
    input.addEventListener('blur', () => {
        input.parentElement.style.transform = '';
    });
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
        const textInput = form.querySelector('input[name="data"]');
        if (textInput.value.trim()) {
            generateQRCode();
        }
    }
    
    // Ctrl+S to download
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        if (downloadBtn.style.display !== 'none' && downloadBtn.href) {
            downloadBtn.click();
        }
    }
});

// Add color picker enhancements with live preview
const colorInputs = document.querySelectorAll('input[type="color"]');
colorInputs.forEach(input => {
    input.addEventListener('change', () => {
        input.style.boxShadow = `0 8px 25px ${input.value}40`;
    });
});

// Initialize auto-generation
setupAutoGeneration();

// Focus on text input when page loads
document.addEventListener('DOMContentLoaded', () => {
    const textInput = form.querySelector('input[name="data"]');
    textInput.focus();
});
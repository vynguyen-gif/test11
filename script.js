document.addEventListener("DOMContentLoaded", () => {
    // --- SIMULATION ---
    const slider = document.getElementById("temp-slider");
    const tempValue = document.getElementById("temp-value");
    const gasColor = document.getElementById("gas-color");
    const explanation = document.getElementById("exp-explanation");
    const canvas = document.getElementById("particle-canvas");
    
    // Ensure canvas dimensions match CSS
    canvas.width = 130;
    canvas.height = 300;
    const ctx = canvas.getContext("2d");

    // Particles array
    let particles = [];
    const numParticles = 80; // Max particles

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 2;
            this.vy = (Math.random() - 0.5) * 2;
            // Each particle has a random threshold between 0 and 1
            this.threshold = Math.random();
        }

        update(speedMultiplier) {
            this.x += this.vx * speedMultiplier;
            this.y += this.vy * speedMultiplier;

            // Bounce off edges
            if (this.x <= 4 || this.x >= canvas.width - 4) this.vx *= -1;
            if (this.y <= 4 || this.y >= canvas.height - 4) this.vy *= -1;
        }

        draw(ratioNO2) {
            ctx.beginPath();
            // If the current NO2 ratio is higher than the particle's threshold, it represents NO2
            let isNO2 = ratioNO2 > this.threshold;
            
            if (isNO2) {
                // NO2 particle: Brownish-red
                ctx.arc(this.x, this.y, 4.5, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(180, 50, 0, 0.85)"; 
            } else {
                // N2O4 particle: Pale/white, slightly larger to visually represent paired molecules
                ctx.arc(this.x, this.y, 6.5, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(240, 240, 240, 0.7)";
            }
            ctx.fill();
        }
    }

    // Initialize particles
    for (let i = 0; i < numParticles; i++) {
        particles.push(new Particle());
    }

    function updateSimulation() {
        const temp = parseInt(slider.value);
        tempValue.textContent = temp;

        // temp ranges from -20 to 100.
        // at -20 (cold), mostly N2O4 (colorless).
        // at 100 (hot), mostly NO2 (brown).
        // Calculate a ratio from 0 to 1 where 0 is -20 and 1 is 100
        let ratio = (temp + 20) / 120; 
        
        // Add a slight curve so the change is more noticeable in the middle
        ratio = Math.pow(ratio, 0.8);

        // Update Gas Color
        // RGB for brown: 139, 69, 19
        // Opacity depends heavily on ratio
        const opacity = 0.05 + (ratio * 0.85);
        gasColor.style.backgroundColor = `rgba(139, 69, 19, ${opacity})`;

        // Update Explanation Text
        if (temp < 15) {
            explanation.innerHTML = "<strong>Giảm nhiệt độ:</strong> Cân bằng chuyển dịch theo chiều thuận (tỏa nhiệt). Hệ tạo ra nhiều khí N₂O₄ (không màu), màu nâu đỏ nhạt dần.";
        } else if (temp > 40) {
            explanation.innerHTML = "<strong>Tăng nhiệt độ:</strong> Cân bằng chuyển dịch theo chiều nghịch (thu nhiệt). Hệ tạo ra nhiều khí NO₂ (màu nâu đỏ), màu của hỗn hợp đậm lên.";
        } else {
            explanation.innerHTML = "<strong>Nhiệt độ thường:</strong> Hệ đang ở trạng thái cân bằng với hỗn hợp chứa cả NO₂ và N₂O₄.";
        }

        return ratio;
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const temp = parseInt(slider.value);
        let ratioNO2 = (temp + 20) / 120;
        ratioNO2 = Math.pow(ratioNO2, 0.8);
        
        // Speed relates to temperature (higher temp = faster particles)
        const speedMultiplier = 0.4 + (ratioNO2 * 2.0);

        particles.forEach(p => {
            p.update(speedMultiplier);
            p.draw(ratioNO2);
        });

        requestAnimationFrame(animate);
    }

    slider.addEventListener("input", updateSimulation);
    
    // Initial calls
    updateSimulation();
    animate();
});

// --- QUIZ LOGIC ---
window.checkAnswer = function(btn, isCorrect) {
    const parent = btn.parentElement;
    const feedback = parent.nextElementSibling;
    
    // Reset all buttons in this group
    const buttons = parent.querySelectorAll('.btn-option');
    buttons.forEach(b => {
        b.classList.remove('correct', 'wrong');
        b.disabled = true; // Lock answers after clicking
    });

    if (isCorrect) {
        btn.classList.add('correct');
        feedback.innerHTML = "🎉 <strong>Chính xác!</strong> Bạn đã nắm rất vững kiến thức.";
        feedback.className = "feedback success";
    } else {
        btn.classList.add('wrong');
        feedback.innerHTML = "💡 <strong>Chưa chính xác.</strong> Hãy xem lại phần 'Hình thành kiến thức mới' nhé!";
        feedback.className = "feedback error";
        
        // Highlight correct answer
        buttons.forEach(b => {
            if(b.getAttribute('onclick').includes('true')) {
                b.classList.add('correct');
                b.style.opacity = '0.7';
            }
        });
    }
    
    // Show feedback
    feedback.classList.remove('hidden');
};

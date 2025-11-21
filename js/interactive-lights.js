// File: js/interactive-lights.js
(() => {
    const canvas = document.getElementById('lights-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let w = canvas.width = innerWidth;
    let h = canvas.height = innerHeight;
    const DPR = window.devicePixelRatio || 1;
    canvas.width = innerWidth * DPR;
    canvas.height = innerHeight * DPR;
    canvas.style.width = innerWidth + 'px';
    canvas.style.height = innerHeight + 'px';
    ctx.scale(DPR, DPR);

    let lights = [];
    const maxLights = 80; 
    const lightSpawnInterval = 100; 
    let lastSpawnTime = 0;

    // 드래그 관련 변수
    let isDragging = false;
    let dragStart = { x: 0, y: 0 };
    let dragEnd = { x: 0, y: 0 };

    function rand(min, max){ return Math.random()*(max-min)+min; }

    function Light(x, y) {
        this.x = x;
        this.y = y;
        this.vx = rand(-1, 1); 
        this.vy = rand(-1, 1); 
        this.r = rand(3, 8); 
        this.life = rand(100, 300); 
        this.maxLife = this.life;
        this.color = `hsl(${rand(180, 240)}, 100%, 70%)`;
    }

    Light.prototype.update = function() {
        this.x += this.vx;
        this.y += this.vy;
        this.life--;

        // 화면 밖으로 나가면 다시 반대편에서 나타나게
        if (this.x < -this.r) this.x = w + this.r;
        if (this.x > w + this.r) this.x = -this.r;
        if (this.y < -this.r) this.y = h + this.r;
        if (this.y > h + this.r) this.y = -this.r;
    };

    Light.prototype.draw = function() {
        const opacity = Math.max(0, this.life / this.maxLife); 
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = opacity;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = this.r * 2; 
        ctx.fill();
        ctx.globalAlpha = 1; 
        ctx.shadowBlur = 0; 
    };

    function spawnLight(x, y) {
        if (lights.length < maxLights) {
            lights.push(new Light(x, y));
        }
    }

    function animate(currentTime) {
        requestAnimationFrame(animate);

        ctx.clearRect(0, 0, w, h); 

        // 불빛 생성 로직
        if (currentTime - lastSpawnTime > lightSpawnInterval && lights.length < maxLights) {
            spawnLight(rand(0, w), rand(0, h));
            lastSpawnTime = currentTime;
        }

        // 불빛 업데이트 및 그리기
        for (let i = 0; i < lights.length; i++) {
            lights[i].update();
            lights[i].draw();

            if (lights[i].life <= 0) {
                lights.splice(i, 1); 
                i--;
            }
        }

        // 드래그 중인 영역 표시 (제거 가능)
        if (isDragging) {
            ctx.beginPath();
            ctx.rect(
                Math.min(dragStart.x, dragEnd.x),
                Math.min(dragStart.y, dragEnd.y),
                Math.abs(dragStart.x - dragEnd.x),
                Math.abs(dragStart.y - dragEnd.y)
            );
            ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    }
    
    // 마우스 이벤트 리스너
    canvas.addEventListener('mousedown', (e) => {
        isDragging = true;
        dragStart.x = e.clientX;
        dragStart.y = e.clientY;
        dragEnd.x = e.clientX;
    });

    canvas.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        dragEnd.x = e.clientX;
        dragEnd.y = e.clientY;

        // 드래그 영역 내 불빛 제거
        const dragRect = {
            x1: Math.min(dragStart.x, dragEnd.x),
            y1: Math.min(dragStart.y, dragEnd.y),
            x2: Math.max(dragStart.x, dragEnd.x),
            y2: Math.max(dragStart.y, dragEnd.y)
        };

        for (let i = 0; i < lights.length; i++) {
            const light = lights[i];
            if (light.x > dragRect.x1 && light.x < dragRect.x2 &&
                light.y > dragRect.y1 && light.y < dragRect.y2) {
                lights.splice(i, 1); 
                i--;
            }
        }
    });

    canvas.addEventListener('mouseup', () => {
        isDragging = false;
        // 드래그 종료 시 불빛 한 번 더 생성
        for(let i=0; i<10; i++) spawnLight(rand(0,w), rand(0,h));
    });

    canvas.addEventListener('mouseleave', () => {
        isDragging = false;
    });

    // 화면 크기 변경 시 캔버스도 리사이즈
    addEventListener('resize', () => {
        w = canvas.width = innerWidth * DPR;
        h = canvas.height = innerHeight * DPR;
        canvas.style.width = innerWidth + 'px';
        canvas.style.height = innerHeight + 'px';
        
        // 오류 수정 부분: 6개 인자 제공
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0); 
    });

    animate(0); // 애니메이션 시작
})();
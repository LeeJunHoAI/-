// File: js/main.js

document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    // 입력 필드 유효성 검사
    if (!username || !password) {
        alert('USER ID와 PASSWORD를 모두 입력해주세요.');
        return;
    }

    // 로그인 성공 애니메이션
    const loginButton = this.querySelector('.btn-login');
    loginButton.textContent = 'ACCESS GRANTED...';
    loginButton.style.backgroundColor = 'green';
    loginButton.style.boxShadow = '0 0 15px green';

    setTimeout(() => {
        // '예나야 사랑해 ❤️' 페이지로 이동
        window.location.href = 'login-success.html'; 
    }, 1000); 
});
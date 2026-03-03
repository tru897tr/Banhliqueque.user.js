// ==UserScript==
// @name         Canva Random Number Picker
// @namespace    http://tampermonkey.net/
// @version      2.1
// @author       Nguyễn Thanh Trứ
// @match        https://*.canva.com/*
// @match        https://cd-li-10.onrender.com/*
// @match        https://lichsu10djsk.onrender.com/*
// @grant        GM_setValue
// @grant        GM_getValue
// ==/UserScript==

(function() {
    'use strict';

    // Lấy danh sách số đã loại bỏ từ storage
    let excludedNumbers = GM_getValue('excludedNumbers', []);

    // CSS Styles
    const styles = `
        * {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
        }
        
        #random-picker-toggle {
            position: fixed;
            bottom: 20px;
            right: 20px;
            width: 56px;
            height: 56px;
            border-radius: 50%;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border: none;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 20px rgba(102, 126, 234, 0.5);
            z-index: 99999;
            transition: all 0.3s ease;
        }
        
        #random-picker-toggle:hover {
            transform: scale(1.1);
            box-shadow: 0 6px 25px rgba(102, 126, 234, 0.6);
        }
        
        #random-picker-toggle svg {
            width: 28px;
            height: 28px;
            fill: white;
        }
        
        #random-picker-panel {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 90%;
            max-width: 420px;
            background: white;
            border-radius: 20px;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
            padding: 30px;
            z-index: 99998;
            display: none;
            animation: fadeInScale 0.3s ease;
        }
        
        @keyframes fadeInScale {
            from {
                opacity: 0;
                transform: translate(-50%, -50%) scale(0.9);
            }
            to {
                opacity: 1;
                transform: translate(-50%, -50%) scale(1);
            }
        }
        
        #random-picker-panel.show {
            display: block;
        }
        
        .panel-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 25px;
        }
        
        .picker-title {
            font-size: 24px;
            font-weight: bold;
            color: #333;
            margin: 0;
        }
        
        .manage-btn {
            background: #f0f0f0;
            border: none;
            border-radius: 10px;
            padding: 8px 16px;
            cursor: pointer;
            font-size: 14px;
            font-weight: 600;
            color: #667eea;
            transition: all 0.2s ease;
        }
        
        .manage-btn:hover {
            background: #e0e0e0;
            transform: translateY(-2px);
        }
        
        .result-container {
            text-align: center;
            margin-bottom: 25px;
        }
        
        .result-label {
            font-size: 14px;
            color: #666;
            margin-bottom: 10px;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        
        .result-display {
            width: min(180px, 40vw);
            height: min(180px, 40vw);
            margin: 0 auto 20px;
            border-radius: 50%;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: min(72px, 15vw);
            font-weight: bold;
            color: white;
            box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
            transition: all 0.3s ease;
        }
        
        .result-display.animate {
            animation: pulse 0.5s ease;
        }
        
        @keyframes pulse {
            0%, 100% {
                transform: scale(1);
            }
            50% {
                transform: scale(1.15);
            }
        }
        
        #pick-button {
            width: 100%;
            padding: 16px;
            border: none;
            border-radius: 12px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            font-size: 18px;
            font-weight: bold;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
        }
        
        #pick-button:hover:not(:disabled) {
            transform: translateY(-3px);
            box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
        }
        
        #pick-button:disabled {
            background: linear-gradient(135deg, #ccc 0%, #999 100%);
            cursor: not-allowed;
            box-shadow: none;
        }
        
        .countdown-text {
            font-size: 16px;
        }
        
        .credit {
            margin-top: 20px;
            text-align: center;
            font-size: 12px;
            color: #999;
            padding-top: 15px;
            border-top: 1px solid #f0f0f0;
        }
        
        .credit-text {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
        }
        
        .credit-icon {
            font-size: 14px;
            animation: heartbeat 1.5s ease-in-out infinite;
        }
        
        .credit-name {
            font-weight: 600;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }
        
        @keyframes heartbeat {
            0%, 100% {
                transform: scale(1);
            }
            25% {
                transform: scale(1.1);
            }
            50% {
                transform: scale(1);
            }
        }
        
        .overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
            z-index: 99997;
            display: none;
            animation: fadeIn 0.3s ease;
        }
        
        .overlay.show {
            display: block;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        .modal {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: white;
            border-radius: 20px;
            padding: 30px;
            z-index: 100000;
            display: none;
            animation: fadeInScale 0.3s ease;
            width: 90%;
            max-width: 600px;
            max-height: 85vh;
            overflow-y: auto;
        }
        
        .modal::-webkit-scrollbar {
            width: 8px;
        }
        
        .modal::-webkit-scrollbar-track {
            background: #f1f1f1;
            border-radius: 10px;
        }
        
        .modal::-webkit-scrollbar-thumb {
            background: #667eea;
            border-radius: 10px;
        }
        
        .modal::-webkit-scrollbar-thumb:hover {
            background: #764ba2;
        }
        
        .modal.show {
            display: block;
        }
        
        .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 2px solid #f0f0f0;
        }
        
        .modal-title {
            font-size: 22px;
            font-weight: bold;
            color: #333;
            margin: 0;
        }
        
        .modal-stats {
            display: flex;
            gap: 20px;
            margin-bottom: 20px;
            padding: 15px;
            background: linear-gradient(135deg, #f5f7fa 0%, #e8ecf1 100%);
            border-radius: 12px;
        }
        
        .stat-item {
            flex: 1;
            text-align: center;
        }
        
        .stat-label {
            font-size: 12px;
            color: #666;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 5px;
        }
        
        .stat-value {
            font-size: 24px;
            font-weight: bold;
            color: #667eea;
        }
        
        .modal-actions {
            display: flex;
            gap: 10px;
            margin-bottom: 20px;
        }
        
        .clear-all-btn {
            flex: 1;
            padding: 12px;
            border: 2px solid #ff4757;
            border-radius: 10px;
            background: white;
            color: #ff4757;
            font-size: 15px;
            font-weight: bold;
            cursor: pointer;
            transition: all 0.2s ease;
        }
        
        .clear-all-btn:hover {
            background: #ff4757;
            color: white;
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(255, 71, 87, 0.3);
        }
        
        .clear-all-btn:disabled {
            opacity: 0.5;
            cursor: not-allowed;
            transform: none;
        }
        
        .close-btn {
            background: none;
            border: none;
            font-size: 28px;
            color: #999;
            cursor: pointer;
            padding: 0;
            width: 32px;
            height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            transition: all 0.2s ease;
        }
        
        .close-btn:hover {
            background: #f0f0f0;
            color: #333;
        }
        
        .numbers-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(70px, 1fr));
            gap: 12px;
            margin-bottom: 20px;
        }
        
        .number-item {
            position: relative;
        }
        
        .number-checkbox {
            position: absolute;
            opacity: 0;
            width: 0;
            height: 0;
        }
        
        .number-label {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 100%;
            height: 70px;
            border: 2px solid #ddd;
            border-radius: 12px;
            font-size: 22px;
            font-weight: bold;
            color: #333;
            cursor: pointer;
            transition: all 0.2s ease;
            background: white;
        }
        
        .number-checkbox:checked + .number-label {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border-color: #667eea;
            position: relative;
        }
        
        .number-checkbox:checked + .number-label::after {
            content: "✕";
            position: absolute;
            top: -8px;
            right: -8px;
            background: #ff4757;
            color: white;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
            font-weight: bold;
            box-shadow: 0 2px 8px rgba(255, 71, 87, 0.4);
        }
        
        .number-label:hover {
            border-color: #667eea;
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        
        .confirm-modal {
            width: 90%;
            max-width: 360px;
        }
        
        .confirm-text {
            font-size: 18px;
            color: #333;
            margin-bottom: 25px;
            text-align: center;
            line-height: 1.5;
        }
        
        .confirm-number {
            color: #667eea;
            font-weight: bold;
            font-size: 24px;
        }
        
        .confirm-buttons {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
        }
        
        .confirm-btn {
            padding: 14px;
            border: none;
            border-radius: 12px;
            font-size: 16px;
            font-weight: bold;
            cursor: pointer;
            transition: all 0.2s ease;
        }
        
        .btn-yes {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
        }
        
        .btn-yes:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
        }
        
        .btn-no {
            background: #f0f0f0;
            color: #333;
        }
        
        .btn-no:hover {
            background: #e0e0e0;
            transform: translateY(-2px);
        }
        
        @media (max-width: 480px) {
            #random-picker-panel {
                padding: 20px;
            }
            
            .picker-title {
                font-size: 20px;
            }
            
            .result-display {
                font-size: min(60px, 15vw);
            }
            
            #pick-button {
                font-size: 16px;
                padding: 14px;
            }
            
            .numbers-grid {
                grid-template-columns: repeat(auto-fill, minmax(50px, 1fr));
                gap: 8px;
            }
            
            .number-label {
                height: 50px;
                font-size: 18px;
            }
        }
    `;

    // Thêm styles vào trang
    const styleSheet = document.createElement('style');
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);

    // Tạo HTML
    const html = `
        <div class="overlay" id="overlay"></div>
        
        <button id="random-picker-toggle">
            <svg viewBox="0 0 24 24">
                <path d="M3 6h18v2H3V6m0 5h18v2H3v-2m0 5h18v2H3v-2z"/>
            </svg>
        </button>
        
        <div id="random-picker-panel">
            <div class="panel-header">
                <h2 class="picker-title">🎲 Bốc Số Ngẫu Nhiên</h2>
                <button class="manage-btn" id="manage-btn">📋 Danh sách đã loại</button>
            </div>
            
            <div class="result-container">
                <div class="result-label">Kết quả</div>
                <div class="result-display" id="result-display">?</div>
            </div>
            
            <button id="pick-button">Bốc Số</button>
            
            <div class="credit">
                <div class="credit-text">
                    <span class="credit-icon">💜</span>
                    <span>Made by</span>
                    <span class="credit-name">Nguyễn Thanh Trứ</span>
                </div>
            </div>
        </div>
        
        <div class="modal" id="manage-modal">
            <div class="modal-header">
                <h3 class="modal-title">📋 Danh sách số đã loại</h3>
                <button class="close-btn" id="close-manage-modal">&times;</button>
            </div>
            
            <div class="modal-stats">
                <div class="stat-item">
                    <div class="stat-label">Tổng số</div>
                    <div class="stat-value">44</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">Đã loại</div>
                    <div class="stat-value" id="excluded-count">0</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">Còn lại</div>
                    <div class="stat-value" id="available-count">44</div>
                </div>
            </div>
            
            <div class="modal-actions">
                <button class="clear-all-btn" id="clear-all-btn">🗑️ Bỏ chọn tất cả</button>
            </div>
            
            <div class="numbers-grid" id="numbers-grid"></div>
        </div>
        
        <div class="modal confirm-modal" id="confirm-modal">
            <p class="confirm-text">
                Bạn có muốn loại bỏ số <span class="confirm-number" id="confirm-number">0</span> khỏi các lượt bốc tiếp theo không?
            </p>
            <div class="confirm-buttons">
                <button class="confirm-btn btn-yes" id="confirm-yes">Có</button>
                <button class="confirm-btn btn-no" id="confirm-no">Không</button>
            </div>
        </div>
    `;

    // Thêm HTML vào trang
    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.appendChild(container);

    // Lấy các elements
    const toggleBtn = document.getElementById('random-picker-toggle');
    const panel = document.getElementById('random-picker-panel');
    const pickBtn = document.getElementById('pick-button');
    const resultDisplay = document.getElementById('result-display');
    const overlay = document.getElementById('overlay');
    const manageBtn = document.getElementById('manage-btn');
    const manageModal = document.getElementById('manage-modal');
    const closeManageModalBtn = document.getElementById('close-manage-modal');
    const numbersGrid = document.getElementById('numbers-grid');
    const confirmModal = document.getElementById('confirm-modal');
    const confirmNumber = document.getElementById('confirm-number');
    const confirmYesBtn = document.getElementById('confirm-yes');
    const confirmNoBtn = document.getElementById('confirm-no');
    const clearAllBtn = document.getElementById('clear-all-btn');
    const excludedCountEl = document.getElementById('excluded-count');
    const availableCountEl = document.getElementById('available-count');

    let isPickingInProgress = false;
    let lastPickedNumber = null;

    // Debug Logger
    const DEBUG = {
        log: (action, data) => {
            const timestamp = new Date().toLocaleTimeString('vi-VN');
            console.log(
                `%c[🎲 Random Picker] %c${timestamp} %c${action}`,
                'color: #667eea; font-weight: bold',
                'color: #999',
                'color: #333; font-weight: bold',
                data || ''
            );
        },
        error: (action, error) => {
            const timestamp = new Date().toLocaleTimeString('vi-VN');
            console.error(
                `%c[🎲 Random Picker] %c${timestamp} %c❌ ${action}`,
                'color: #667eea; font-weight: bold',
                'color: #999',
                'color: #ff4757; font-weight: bold',
                error
            );
        },
        state: () => {
            console.group('%c[🎲 Random Picker] Trạng thái hiện tại', 'color: #667eea; font-weight: bold');
            console.log('Số đã loại:', excludedNumbers);
            console.log('Số lượng đã loại:', excludedNumbers.length);
            console.log('Số lượng còn lại:', 44 - excludedNumbers.length);
            console.log('Đang bốc số:', isPickingInProgress);
            console.log('Số vừa bốc:', lastPickedNumber);
            console.groupEnd();
        }
    };

    DEBUG.log('Script khởi động', { version: '2.1' });
    DEBUG.state();

    // Cập nhật stats
    function updateStats() {
        const excludedCount = excludedNumbers.length;
        const availableCount = 44 - excludedCount;
        
        excludedCountEl.textContent = excludedCount;
        availableCountEl.textContent = availableCount;
        
        // Disable nút clear all nếu không có số nào bị loại
        clearAllBtn.disabled = excludedCount === 0;
        
        DEBUG.log('Cập nhật thống kê', { 
            excluded: excludedCount, 
            available: availableCount 
        });
    }

    // Tạo danh sách số từ 1-44
    function createNumbersGrid() {
        DEBUG.log('Tạo lưới số', { total: 44 });
        
        numbersGrid.innerHTML = '';
        for (let i = 1; i <= 44; i++) {
            const item = document.createElement('div');
            item.className = 'number-item';
            
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'number-checkbox';
            checkbox.id = `num-${i}`;
            checkbox.value = i;
            checkbox.checked = excludedNumbers.includes(i);
            
            checkbox.addEventListener('change', (e) => {
                const num = parseInt(e.target.value);
                const isChecked = e.target.checked;
                
                if (isChecked) {
                    if (!excludedNumbers.includes(num)) {
                        excludedNumbers.push(num);
                        DEBUG.log('Loại bỏ số', { number: num });
                    }
                } else {
                    excludedNumbers = excludedNumbers.filter(n => n !== num);
                    DEBUG.log('Khôi phục số', { number: num });
                }
                
                GM_setValue('excludedNumbers', excludedNumbers);
                updateStats();
                DEBUG.state();
            });
            
            const label = document.createElement('label');
            label.className = 'number-label';
            label.htmlFor = `num-${i}`;
            label.textContent = i;
            
            item.appendChild(checkbox);
            item.appendChild(label);
            numbersGrid.appendChild(item);
        }
        
        updateStats();
    }

    // Toggle panel
    toggleBtn.addEventListener('click', () => {
        const isShowing = panel.classList.contains('show');
        panel.classList.toggle('show');
        overlay.classList.toggle('show');
        
        if (!isShowing) {
            overlay.style.zIndex = '99997';
            DEBUG.log('Mở bảng chính');
        } else {
            DEBUG.log('Đóng bảng chính');
        }
    });

    // Mở modal quản lý
    manageBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        createNumbersGrid();
        manageModal.classList.add('show');
        overlay.classList.add('show');
        overlay.style.zIndex = '99999';
        DEBUG.log('Mở modal quản lý danh sách');
    });

    // Đóng modal quản lý
    closeManageModalBtn.addEventListener('click', () => {
        manageModal.classList.remove('show');
        overlay.classList.remove('show');
        DEBUG.log('Đóng modal quản lý');
    });

    // Clear all excluded numbers
    clearAllBtn.addEventListener('click', () => {
        if (excludedNumbers.length === 0) return;
        
        const count = excludedNumbers.length;
        excludedNumbers = [];
        GM_setValue('excludedNumbers', excludedNumbers);
        
        // Uncheck tất cả checkboxes
        document.querySelectorAll('.number-checkbox').forEach(cb => {
            cb.checked = false;
        });
        
        updateStats();
        DEBUG.log('Xóa tất cả số đã loại', { count });
        DEBUG.state();
    });

    // Đóng khi click overlay
    overlay.addEventListener('click', () => {
        panel.classList.remove('show');
        manageModal.classList.remove('show');
        confirmModal.classList.remove('show');
        overlay.classList.remove('show');
        DEBUG.log('Đóng tất cả popup (click overlay)');
    });

    // Hàm lấy số ngẫu nhiên không bị loại bỏ
    function getRandomAvailableNumber() {
        const availableNumbers = [];
        for (let i = 1; i <= 44; i++) {
            if (!excludedNumbers.includes(i)) {
                availableNumbers.push(i);
            }
        }
        
        DEBUG.log('Lấy danh sách số có sẵn', { 
            available: availableNumbers.length,
            numbers: availableNumbers 
        });
        
        if (availableNumbers.length === 0) {
            DEBUG.error('Không còn số nào để bốc', 'Tất cả số đã bị loại');
            alert('Tất cả các số đã bị loại bỏ! Vui lòng bỏ chọn một số số trong danh sách.');
            return null;
        }
        
        return availableNumbers[Math.floor(Math.random() * availableNumbers.length)];
    }

    // Hàm hiển thị confirm modal
    function showConfirmModal(number) {
        lastPickedNumber = number;
        confirmNumber.textContent = number;
        confirmModal.classList.add('show');
        overlay.classList.add('show');
        overlay.style.zIndex = '99999';
        DEBUG.log('Hiển thị xác nhận loại bỏ', { number });
    }

    // Xác nhận loại bỏ số
    confirmYesBtn.addEventListener('click', () => {
        if (lastPickedNumber && !excludedNumbers.includes(lastPickedNumber)) {
            excludedNumbers.push(lastPickedNumber);
            GM_setValue('excludedNumbers', excludedNumbers);
            DEBUG.log('Xác nhận loại bỏ số', { number: lastPickedNumber });
            DEBUG.state();
        }
        confirmModal.classList.remove('show');
        overlay.classList.remove('show');
        lastPickedNumber = null;
    });

    // Không loại bỏ số
    confirmNoBtn.addEventListener('click', () => {
        DEBUG.log('Không loại bỏ số', { number: lastPickedNumber });
        confirmModal.classList.remove('show');
        overlay.classList.remove('show');
        lastPickedNumber = null;
    });

    // Hàm bốc số ngẫu nhiên
    function pickRandomNumber() {
        if (isPickingInProgress) {
            DEBUG.log('Bỏ qua - đang bốc số');
            return;
        }
        
        DEBUG.log('Bắt đầu bốc số');
        
        const finalNumber = getRandomAvailableNumber();
        if (finalNumber === null) {
            DEBUG.error('Không thể bốc số', 'Không có số nào khả dụng');
            return;
        }
        
        DEBUG.log('Số được chọn', { number: finalNumber });
        
        isPickingInProgress = true;
        pickBtn.disabled = true;
        
        // Hiệu ứng animation khi bốc
        let animationCount = 0;
        DEBUG.log('Bắt đầu animation');
        
        const animationInterval = setInterval(() => {
            const randomNum = getRandomAvailableNumber() || Math.floor(Math.random() * 44) + 1;
            resultDisplay.textContent = randomNum;
            animationCount++;
            
            if (animationCount >= 20) {
                clearInterval(animationInterval);
                DEBUG.log('Kết thúc animation', { iterations: animationCount });
                
                // Hiển thị số cuối cùng
                resultDisplay.textContent = finalNumber;
                resultDisplay.classList.add('animate');
                
                setTimeout(() => {
                    resultDisplay.classList.remove('animate');
                    // Hiển thị confirm modal
                    showConfirmModal(finalNumber);
                }, 500);
                
                // Đếm ngược 3 giây
                let countdown = 3;
                pickBtn.innerHTML = `<span class="countdown-text">Vui lòng chờ ${countdown}s</span>`;
                DEBUG.log('Bắt đầu đếm ngược', { seconds: countdown });
                
                const countdownInterval = setInterval(() => {
                    countdown--;
                    if (countdown > 0) {
                        pickBtn.innerHTML = `<span class="countdown-text">Vui lòng chờ ${countdown}s</span>`;
                    } else {
                        clearInterval(countdownInterval);
                        pickBtn.innerHTML = 'Bốc Số';
                        pickBtn.disabled = false;
                        isPickingInProgress = false;
                        DEBUG.log('Sẵn sàng cho lượt tiếp theo');
                    }
                }, 1000);
            }
        }, 50);
    }

    // Event listener cho nút bốc
    pickBtn.addEventListener('click', pickRandomNumber);

    console.log('%c🎲 Canva Random Number Picker v2.1 đã được kích hoạt!', 'color: #667eea; font-size: 16px; font-weight: bold');
    console.log('%cGõ RandomPickerDebug.state() để xem trạng thái hiện tại', 'color: #999; font-style: italic');
    
    // Export DEBUG để có thể truy cập từ console
    window.RandomPickerDebug = DEBUG;
})();

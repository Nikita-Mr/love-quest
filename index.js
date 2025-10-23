$(document).ready(function () {
  var envelope = $('#envelope');
  var btn_open = $('#open');
  var btn_reset = $('#reset');

  envelope.click(function () {
    open();
  });
  btn_open.click(function () {
    open();
  });
  btn_reset.click(function () {
    close();
  });

  function open() {
    envelope.addClass('open').removeClass('close');
  }
  function close() {
    envelope.addClass('close').removeClass('open');
  }
});

class SafeWheel {
  constructor(wheelElement) {
    this.wheel = wheelElement;
    this.inputs = document.querySelectorAll('input[type=number]');
    this.activeInputIndex = 0;
    this.currentRotation = 0;
    this.isDragging = false;
    this.startY = 0;
    this.lastY = 0;

    this.init();
  }

  init() {
    this.createDigits();
    this.addEventListeners();
    this.setActiveInput(0); // Активируем первый инпут по умолчанию
  }

  createDigits() {
    // Убедимся что цифры созданы только один раз
    if (this.wheel.querySelectorAll('.digit').length === 0) {
      const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
      digits.forEach((digit, index) => {
        const digitElement = document.createElement('div');
        digitElement.className = 'digit';
        digitElement.textContent = digit;
        digitElement.style.setProperty('--angle', `${index * 36}deg`);
        this.wheel.appendChild(digitElement);
      });
    }
  }

  addEventListeners() {
    // События для инпутов (активация при касании)
    this.inputs.forEach((input, index) => {
      input.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.setActiveInput(index);
      });

      input.addEventListener('focus', () => {
        this.setActiveInput(index);
      });
    });

    // События для колесика
    this.wheel.addEventListener('touchstart', this.handleTouchStart.bind(this));
    this.wheel.addEventListener('touchmove', this.handleTouchMove.bind(this));
    this.wheel.addEventListener('touchend', this.handleTouchEnd.bind(this));

    // Колесо мыши для десктопа
    this.wheel.addEventListener('wheel', this.handleWheel.bind(this));

    // Клик по цифрам (опционально)
    this.wheel.addEventListener('click', (e) => {
      if (e.target.classList.contains('digit')) {
        const digit = parseInt(e.target.textContent);
        this.setInputValue(digit);
      }
    });
  }

  handleTouchStart(e) {
    e.preventDefault();
    this.isDragging = true;
    this.startY = e.touches[0].clientY;
    this.lastY = this.startY;

    // Добавляем визуальную обратную связь
    this.wheel.style.transition = 'none';
  }

  handleTouchMove(e) {
    if (!this.isDragging) return;
    e.preventDefault();

    const currentY = e.touches[0].clientY;
    const deltaY = this.lastY - currentY;

    this.rotateWheel(deltaY * 2); // Множитель для чувствительности

    this.lastY = currentY;
  }

  handleTouchEnd() {
    this.isDragging = false;

    // Плавное завершение вращения
    this.wheel.style.transition = 'transform 0.3s ease-out';
    setTimeout(() => {
      this.wheel.style.transition = '';
    }, 300);
  }

  handleWheel(e) {
    e.preventDefault();
    this.rotateWheel(e.deltaY); // Инвертируем для естественного вращения
  }

  rotateWheel(delta) {
    this.currentRotation += delta;

    // Ограничиваем максимальное вращение для плавности
    if (this.currentRotation > 3600) this.currentRotation = 3600;
    if (this.currentRotation < -3600) this.currentRotation = -3600;

    this.wheel.style.transform = `rotate(${this.currentRotation}deg)`;

    // Получаем текущую цифру под индикатором (предполагаем что индикатор сверху)
    const currentDigit = this.getCurrentDigit();
    this.setInputValue(currentDigit);
  }

  getCurrentDigit() {
    // Нормализуем вращение от 0 до 360
    const normalizedRotation = (360 - (this.currentRotation % 360)) % 360;
    // Вычисляем индекс цифры (0-9)
    const digitIndex = Math.floor(normalizedRotation / 36) % 10;
    return digitIndex;
  }

  setActiveInput(index) {
    // Убираем выделение со всех инпутов
    this.inputs.forEach((input) => {
      input.style.backgroundColor = '#f9dfed';
      input.style.border = 'none';
    });

    // Выделяем активный инпут
    this.activeInputIndex = index;
    this.inputs[index].style.backgroundColor = '#ffb6e1';
    this.inputs[index].style.border = '2px solid #e60073';

    // Фокусируем на инпуте (но inputmode="none" предотвратит клавиатуру)
    this.inputs[index].focus();
  }

  setInputValue(digit) {
    if (this.inputs[this.activeInputIndex]) {
      this.inputs[this.activeInputIndex].value = digit;

      // Триггерим событие input для проверки кода
      const event = new Event('input', { bubbles: true });
      this.inputs[this.activeInputIndex].dispatchEvent(event);
    }
  }
}

// Добавим индикатор для колесика в CSS
const style = document.createElement('style');
style.textContent = `
    .input-safe {
        position: relative;
        cursor: grab;
        user-select: none;
        transition: transform 0.1s ease-out;
    }
    
    .input-safe:active {
        cursor: grabbing;
    }
    
    .input-safe::before {
        content: '';
        position: absolute;
        top: 40px;
        left: 50%;
        width: 3px;
        height: 15px;
        background: red;
        transform: translateX(-50%);
        z-index: 2;
    }
    
    .digit {
    position: absolute;
    width: 30px;
    height: 30px;
    text-align: center;
    line-height: 30px;
    font-weight: bold;
    font-size: 26px;
  
    /* Центрируем цифру */
    top: 50%;
    left: 50%;
    margin-left: -15px;
    margin-top: -15px;
  
    /* Поворачиваем и перемещаем по окружности */
    transform:
    rotate(var(--angle)) translateY(-80px) rotate(calc(-0 * var(--angle)));
      pointer-events: none;
    }
    
    input[type="number"]:focus {
        outline: none;
    }
    
    /* Визуальная обратная связь при касании колесика */
    .input-safe.touching {
        transform: scale(0.95);
        transition: transform 0.1s ease;
    }
`;

document.head.appendChild(style);

// Инициализация когда DOM загружен
document.addEventListener('DOMContentLoaded', function () {
  const wheelElement = document.querySelector('.input-safe');
  const safeWheel = new SafeWheel(wheelElement);

  // Также добавим обработчики для прямого ввода в инпуты (на всякий случай)
  const numInput = document.querySelectorAll('input[type=number]');

  numInput.forEach((el) => {
    el.addEventListener('input', function () {
      if (
        (numInput[0].value == 7) &
        (numInput[1].value == 7) &
        (numInput[2].value == 5)
      ) {
        setTimeout(() => {
          document.querySelector('.envlope-wrapper').style.display = 'block';
          document.querySelector('.reset').style.display = 'block';
          document.querySelector('.lock-wrapper').style.display = 'none';
          document.querySelectorAll('.back').forEach((el) => {
            el.style.display = 'none';
          });
        }, 2000);
        document.querySelector('.duga').classList.add('unlock');
      }
    });
  });
});

document.querySelector('.next').addEventListener('click', function () {
  document.querySelector('.descr').style.display = 'none';
  document.querySelector('#next').style.display = 'block';
  document.querySelector('.victorina').style.display = 'flex';
});
let url = window.location.pathname;
if (url == '/victorina.html') {
  document.querySelector('body').style.backgroundColor = '#FFF';
}

let victorina_info = [
  { 
    ques: 'Ты меня любишь?', 
    answ: 'Да',
    type: 'text'
  },
  { 
    ques: 'Какой твой любимый цвет?', 
    answ: ['Красный', 'Синий', 'Зеленый', 'Розовый'],
    type: 'choice'
  },
  { 
    ques: 'Сколько будет 2+2?', 
    answ: '4',
    type: 'text'
  },
  { 
    ques: 'Выбери правильный вариант', 
    answ: ['Первый', 'Второй', 'Третий', 'Четвертый'],
    correct: 1, // индекс правильного ответа
    type: 'choice'
  }
];

let currentQuestion = 0;
let send = document.querySelector('#next');
let victorina = document.querySelector('.victorina');

function showQuestion(index) {
  if (index >= victorina_info.length) {
    // Викторина завершена
    victorina.innerHTML = `
      <div class="header">
        <h1>Поздравляю! 🎉</h1>
      </div>
      <div class="main">
        <p>Ты прошла всю викторину! Ты самая лучшая! 💖</p>
      </div>
    `;
    send.style.display = 'none';
    return;
  }

  const question = victorina_info[index];
  let answerHTML = '';

  if (question.type === 'text') {
    answerHTML = `
      <textarea id="answer" name="answer" rows="5" cols="33" placeholder="Введи свой ответ..."></textarea>
    `;
  } else if (question.type === 'choice') {
    answerHTML = `
      <div class="choices">
        ${question.answ.map((answer, i) => `
          <label class="choice">
            <input type="radio" name="answer" value="${answer}">
            <span>${answer}</span>
          </label>
        `).join('')}
      </div>
    `;
  }

  victorina.innerHTML = `
    <div class="header">
      <h1>${question.ques}</h1>
    </div>
    <div class="main">
      ${answerHTML}
    </div>
    <div class="alert" style="display: none;"></div>
  `;
}

function checkAnswer() {
  const question = victorina_info[currentQuestion];
  let userAnswer = '';
  let isCorrect = false;

  if (question.type === 'text') {
    userAnswer = document.querySelector('#answer').value.trim();
    isCorrect = userAnswer.toLowerCase() === question.answ.toLowerCase();
  } else if (question.type === 'choice') {
    const selected = document.querySelector('input[name="answer"]:checked');
    if (selected) {
      userAnswer = selected.value;
      if (question.correct !== undefined) {
        // Если указан индекс правильного ответа
        isCorrect = question.answ[question.correct] === userAnswer;
      } else {
        // Если правильный ответ - первый в массиве
        isCorrect = question.answ[0] === userAnswer;
      }
    }
  }

  const alert = document.querySelector('.alert');
  
  if (isCorrect) {
    alert.innerHTML = 'Молодец! ♥';
    alert.className = 'alert success';
    alert.style.display = 'flex';
    
    setTimeout(() => {
      currentQuestion++;
      showQuestion(currentQuestion);
    }, 1500);
  } else {
    alert.innerHTML = 'Заново! 💕';
    alert.className = 'alert error';
    alert.style.display = 'flex';
    
    setTimeout(() => {
      alert.style.display = 'none';
      currentQuestion = 0
      showQuestion(currentQuestion);
    }, 2000);
  }
}

// Инициализация
showQuestion(currentQuestion);
send.addEventListener('click', checkAnswer);

// Обработка Enter для текстовых полей
victorina.addEventListener('keypress', function(e) {
  if (e.key === 'Enter' && victorina_info[currentQuestion].type === 'text') {
    checkAnswer();
  }
});

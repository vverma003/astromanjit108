const bookingApiUrl = 'https://script.google.com/macros/s/AKfycbx0p5VsH2PXvcMYOtN43zPQP-sBYVl3Hbxlw6_Dp2vaZDqNO3Icx1Fna9894L1kJFnjYg/exec';
const calendarGrid = document.getElementById('calendar-grid');
const calendarMonth = document.getElementById('calendar-month');
const calendarPrev = document.getElementById('calendar-prev');
const selectedDateLabel = document.getElementById('selected-date');
const bookingForm = document.getElementById('booking-form');
const bookingStatus = document.getElementById('booking-status');
const BOOKING_TIMEZONE = 'Asia/Kolkata';

function getIstNowParts() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: BOOKING_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).formatToParts(new Date());

  const get = (type) => Number(parts.find((p) => p.type === type).value);
  const hour = get('hour') === 24 ? 0 : get('hour');
  return {
    year: get('year'),
    month: get('month') - 1,
    day: get('day'),
    minutesOfDay: hour * 60 + get('minute')
  };
}

function getIstToday() {
  const { year, month, day } = getIstNowParts();
  return new Date(year, month, day);
}

function parseSlotMinutes(timeStr) {
  const match = String(timeStr).match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return 0;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const meridiem = match[3].toUpperCase();
  if (meridiem === 'PM' && hour < 12) hour += 12;
  if (meridiem === 'AM' && hour === 12) hour = 0;
  return hour * 60 + minute;
}

function isSlotUnavailable(date, time, unavailableList) {
  if (unavailableList.includes(slotKey(date, time))) return true;
  const istNow = getIstNowParts();
  const istToday = new Date(istNow.year, istNow.month, istNow.day);
  if (date < istToday) return true;
  if (toDateKey(date) === toDateKey(istToday)) {
    return parseSlotMinutes(time) <= istNow.minutesOfDay;
  }
  return false;
}

let calendarCursor = getIstToday();
calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth(), 1);
let selectedDate = null;
let unavailableSlots = [];

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function normalizeSlot(slot) {
  const [datePart, timePart, ...remaining] = String(slot).split('|');
  if (!timePart) return String(slot);

  let dateKey = datePart.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(dateKey)) {
    dateKey = dateKey.slice(0, 10);
  } else {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const dateMatch = dateKey.match(/(?:^|\s)([A-Z][a-z]{2})\s+(\d{1,2})\s+(\d{4})(?:\s|$)/);
    if (dateMatch) {
      const month = monthNames.indexOf(dateMatch[1]);
      if (month >= 0) {
        dateKey = `${dateMatch[3]}-${String(month + 1).padStart(2, '0')}-${String(Number(dateMatch[2])).padStart(2, '0')}`;
      }
    } else {
      const parsedDate = new Date(dateKey);
      if (!Number.isNaN(parsedDate.getTime())) dateKey = toDateKey(parsedDate);
    }
  }

  const rawTime = [timePart, ...remaining].join('|').trim();
  const timeMatch = rawTime.match(/(\d{1,2}):(\d{2})(?:\s*(AM|PM))?/i);
  let normalizedTime = rawTime;
  if (timeMatch) {
    let hour = Number(timeMatch[1]);
    const minute = timeMatch[2];
    const meridiem = timeMatch[3]?.toUpperCase();

    if (meridiem) {
      if (meridiem === 'PM' && hour < 12) hour += 12;
      if (meridiem === 'AM' && hour === 12) hour = 0;
    }

    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    normalizedTime = `${String(displayHour).padStart(2, '0')}:${minute} ${period}`;
  }

  return `${dateKey}|${normalizedTime}`;
}

function getUnavailableSlots() {
  return unavailableSlots;
}

function slotKey(date, time) {
  return `${toDateKey(date)}|${time}`;
}

function loadAvailability() {
  return new Promise((resolve) => {
    const callbackName = `bookingAvailability_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    let script = null;
    const timeout = window.setTimeout(() => {
      cleanup();
      resolve();
    }, 10000);

    function cleanup() {
      window.clearTimeout(timeout);
      delete window[callbackName];
      if (script) script.remove();
    }

    window[callbackName] = (result) => {
      unavailableSlots = (result.confirmed || []).map(normalizeSlot);
      cleanup();
      renderCalendar();
      if (selectedDate) updateTimeAvailability();
      resolve();
    };

    script = document.createElement('script');
    script.src = `${bookingApiUrl}?availability=1&callback=${encodeURIComponent(callbackName)}&_=${Date.now()}`;
    script.onerror = () => {
      cleanup();
      resolve();
    };
    document.body.appendChild(script);
  });
}

function renderCalendar() {
  const year = calendarCursor.getFullYear();
  const month = calendarCursor.getMonth();
  const today = getIstToday();
  const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  calendarPrev.disabled = calendarCursor <= currentMonth;
  const unavailable = getUnavailableSlots();
  const availableTimes = ['09:00 AM', '11:00 AM', '01:00 PM', '03:00 PM', '05:00 PM', '07:00 PM'];
  calendarMonth.textContent = calendarCursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  calendarGrid.innerHTML = '';

  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let i = 0; i < firstWeekday; i++) {
    calendarGrid.appendChild(document.createElement('span'));
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'calendar-day';
    button.textContent = day;
    button.setAttribute('role', 'gridcell');
    const fullyBooked = availableTimes.every((time) => isSlotUnavailable(date, time, unavailable));
    if (date < today) {
      button.disabled = true;
      button.classList.add('past-date');
    } else if (fullyBooked) {
      button.disabled = true;
      button.classList.add('past-date');
      button.title = 'No available slots';
    } else {
      button.addEventListener('click', () => {
        selectedDate = date;
        selectedDateLabel.textContent = date.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        document.querySelectorAll('.calendar-day.selected').forEach((item) => item.classList.remove('selected'));
        button.classList.add('selected');
        updateTimeAvailability();
        bookingStatus.textContent = '';
      });
    }
    if (selectedDate && toDateKey(date) === toDateKey(selectedDate)) button.classList.add('selected');
    calendarGrid.appendChild(button);
  }
}

function updateTimeAvailability() {
  const unavailable = getUnavailableSlots();
  document.querySelectorAll('#time-grid label').forEach((label) => {
    const input = label.querySelector('input');
    const time = input.value;
    const isUnavailable = Boolean(selectedDate && isSlotUnavailable(selectedDate, time, unavailable));
    input.disabled = isUnavailable;
    if (isUnavailable) input.checked = false;
    label.classList.toggle('unavailable-slot', isUnavailable);
    const text = label.querySelector('span');
    text.textContent = isUnavailable ? `${time} — Unavailable` : time;
  });
}

calendarPrev.addEventListener('click', () => {
  const today = getIstToday();
  const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  if (calendarCursor <= currentMonth) return;
  calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() - 1, 1);
  renderCalendar();
});

document.getElementById('calendar-next').addEventListener('click', () => {
  calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() + 1, 1);
  renderCalendar();
});

bookingForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!selectedDate) {
    bookingStatus.textContent = 'Please select a date.';
    return;
  }

  const formData = new FormData(bookingForm);
  const time = formData.get('time');
  if (!time) {
    bookingStatus.textContent = 'Please select an available time slot.';
    return;
  }

  const unavailable = getUnavailableSlots();
  if (isSlotUnavailable(selectedDate, time, unavailable)) {
    bookingStatus.textContent = 'That slot is unavailable. Please choose another time.';
    updateTimeAvailability();
    return;
  }

  const submitButton = bookingForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  bookingStatus.textContent = 'Sending your request...';

  const payload = new URLSearchParams({
    name: formData.get('name') || '',
    contact: formData.get('contact') || '',
    consultation: selectedConsultationName.textContent,
    amount: selectedConsultationAmount.textContent,
    date: toDateKey(selectedDate),
    time,
    duration: formData.get('duration') || '',
    notes: formData.get('notes') || ''
  });

  try {
    await fetch(bookingApiUrl, {
      method: 'POST',
      mode: 'no-cors',
      body: payload
    });
    bookingStatus.textContent = 'Your request was sent. It remains pending until Manjit confirms it.';
    bookingForm.reset();
    loadAvailability();
  } catch (error) {
    console.error(error);
    bookingStatus.textContent = 'Unable to send the request. Please try again.';
  } finally {
    submitButton.disabled = false;
  }
});

window.refreshBookingAvailability = loadAvailability;

renderCalendar();
loadAvailability();

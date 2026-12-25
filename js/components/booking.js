const calendarGrid = document.getElementById('calendar-grid');
      const calendarMonth = document.getElementById('calendar-month');
      const calendarPrev = document.getElementById('calendar-prev');
      const selectedDateLabel = document.getElementById('selected-date');
      const bookingForm = document.getElementById('booking-form');
      const bookingStatus = document.getElementById('booking-status');
      let calendarCursor = new Date();
      calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth(), 1);
      let selectedDate = null;

      function toDateKey(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      }

      function renderCalendar() {
        const year = calendarCursor.getFullYear();
        const month = calendarCursor.getMonth();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        calendarPrev.disabled = calendarCursor <= currentMonth;
        const unavailableSlots = getUnavailableSlots();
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
          const fullyBooked = availableTimes.every((time) => unavailableSlots.includes(slotKey(date, time)));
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

      function getUnavailableSlots() {
        try {
          return JSON.parse(localStorage.getItem('astromanjitUnavailableSlots') || '[]');
        } catch {
          return [];
        }
      }

      function slotKey(date, time) {
        return `${toDateKey(date)}|${time}`;
      }

      function updateTimeAvailability() {
        const unavailableSlots = getUnavailableSlots();
        document.querySelectorAll('#time-grid label').forEach((label) => {
          const input = label.querySelector('input');
          const time = input.value;
          const unavailable = Boolean(selectedDate && unavailableSlots.includes(slotKey(selectedDate, time)));
          input.disabled = unavailable;
          input.checked = false;
          label.classList.toggle('unavailable-slot', unavailable);
          const text = label.querySelector('span');
          text.textContent = unavailable ? `${time} — Unavailable` : time;
        });
      }

      calendarPrev.addEventListener('click', () => {
        const today = new Date();
        const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        if (calendarCursor <= currentMonth) {
          return;
        }
        calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() - 1, 1);
        renderCalendar();
      });

      document.getElementById('calendar-next').addEventListener('click', () => {
        calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() + 1, 1);
        renderCalendar();
      });

      bookingForm.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!selectedDate) {
          bookingStatus.textContent = 'Please select a date.';
          return;
        }
        const data = new FormData(bookingForm);
        const time = data.get('time');
        if (!time) {
          bookingStatus.textContent = 'Please select an available time slot.';
          return;
        }
        const unavailableSlots = getUnavailableSlots();
        const key = slotKey(selectedDate, time);
        if (unavailableSlots.includes(key)) {
          bookingStatus.textContent = 'That slot is unavailable. Please choose another time.';
          updateTimeAvailability();
          return;
        }
        unavailableSlots.push(key);
        localStorage.setItem('astromanjitUnavailableSlots', JSON.stringify(unavailableSlots));
        const dateText = selectedDate.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        const subject = encodeURIComponent(`Booking request: ${dateText} at ${time}`);
        const body = encodeURIComponent([
          'New booking request',
          '',
          `Name: ${data.get('name')}`,
          `Contact: ${data.get('contact')}`,
          `Consultation: ${selectedConsultationName.textContent}`,
          `Payment amount: ${selectedConsultationAmount.textContent}`,
          `Date: ${dateText}`,
          `Time: ${time}`,
          `Duration: ${data.get('duration')}`,
          `Notes: ${data.get('notes') || 'None'}`,
          '',
          'Status: Pending approval'
        ].join('\n'));
        bookingStatus.textContent = 'Pending approval. An email draft for Manjit will now open.';
        updateTimeAvailability();
        window.location.href = `mailto:jupiterastro09@gmail.com?subject=${subject}&body=${body}`;
      });

      renderCalendar();

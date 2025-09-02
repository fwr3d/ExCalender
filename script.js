class Calendar {
    constructor() {
        this.currentDate = new Date();
        this.currentMonth = this.currentDate.getMonth();
        this.currentYear = this.currentDate.getFullYear();
        this.events = JSON.parse(localStorage.getItem('calendarEvents')) || {};
        this.selectedDate = null;
        this.editingEvent = null;
        
        this.init();
    }

    init() {
        this.updateDateDisplay();
        this.addPresetHolidays();
        this.renderCalendar();
        this.bindEvents();
        this.loadEvents();
    }

    updateDateDisplay() {
        const dateElement = document.getElementById('current-date');
        const today = new Date();
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        dateElement.textContent = today.toLocaleDateString('en-US', options);
    }

    addPresetHolidays() {
        // Check if holidays have already been added
        const holidaysAdded = localStorage.getItem('holidaysAdded');
        if (holidaysAdded) {
            return; // Holidays already exist, don't add again
        }
        
        const currentYear = new Date().getFullYear();
        const holidays = this.getHolidaysForYear(currentYear);
        
        holidays.forEach(holiday => {
            const dateKey = this.getDateKey(holiday.date);
            
            // Only add if not already exists
            if (!this.events[dateKey]) {
                this.events[dateKey] = [];
            }
            
            // Check if holiday already exists
            const holidayExists = this.events[dateKey].some(event => 
                event.text === holiday.name && event.isHoliday
            );
            
            if (!holidayExists) {
                this.events[dateKey].push({
                    text: holiday.name,
                    time: 'All day',
                    description: holiday.description || '',
                    isHoliday: true
                });
            }
        });
        
        // Mark holidays as added and save to localStorage
        localStorage.setItem('holidaysAdded', 'true');
        localStorage.setItem('calendarEvents', JSON.stringify(this.events));
    }

    getHolidaysForYear(year) {
        const holidays = [
            // Fixed date holidays
            { name: "New Year's Day", month: 0, day: 1, description: "Federal holiday celebrating the start of the new year" },
            { name: "Groundhog Day", month: 1, day: 2, description: "Traditional celebration predicting the arrival of spring" },
            { name: "Valentine's Day", month: 1, day: 14, description: "Day of romance and love" },

            { name: "St. Patrick's Day", month: 2, day: 17, description: "Celebrates Irish culture and heritage" },
            { name: "April Fools' Day", month: 3, day: 1, description: "Day of practical jokes and hoaxes" },
            { name: "Earth Day", month: 3, day: 22, description: "Environmental awareness and protection" },
            { name: "Cinco de Mayo", month: 4, day: 5, description: "Celebrates Mexican heritage and culture" },
            { name: "Flag Day", month: 5, day: 14, description: "Celebrates the adoption of the US flag" },
            { name: "Independence Day", month: 6, day: 4, description: "Celebrates the Declaration of Independence" },
            { name: "Grandparents' Day", month: 8, day: 8, description: "Honors grandparents and their contributions" },
            { name: "Patriot Day", month: 8, day: 11, description: "Remembers the September 11 attacks" },
            { name: "Constitution Day", month: 8, day: 17, description: "Celebrates the signing of the US Constitution" },
            { name: "Halloween", month: 9, day: 31, description: "Traditional celebration with costumes and trick-or-treating" },
            { name: "All Saints' Day", month: 10, day: 1, description: "Christian holiday honoring all saints" },
            { name: "Veterans Day", month: 10, day: 11, description: "Honors military veterans" },

            { name: "Pearl Harbor Day", month: 11, day: 7, description: "Remembers the attack on Pearl Harbor" },
            { name: "Christmas Eve", month: 11, day: 24, description: "Evening before Christmas Day" },
            { name: "Christmas Day", month: 11, day: 25, description: "Christian holiday celebrating the birth of Jesus Christ" },
            { name: "Kwanzaa", month: 11, day: 26, description: "African-American cultural celebration" },
            { name: "New Year's Eve", month: 11, day: 31, description: "Celebration of the last day of the year" },
            
            // Variable date holidays (calculated for the year)
            ...this.getVariableHolidays(year)
        ];
        
        return holidays.map(holiday => ({
            ...holiday,
            date: new Date(year, holiday.month, holiday.day)
        }));
    }

    getVariableHolidays(year) {
        const holidays = [];
        
        // Martin Luther King Jr. Day (3rd Monday in January)
        const mlkDay = this.getNthWeekday(year, 0, 1, 3); // January, Monday, 3rd
        holidays.push({
            name: "Martin Luther King Jr. Day",
            month: mlkDay.getMonth(),
            day: mlkDay.getDate(),
            description: "Honors the civil rights leader Martin Luther King Jr."
        });
        
        // Presidents' Day (3rd Monday in February)
        const presidentsDay = this.getNthWeekday(year, 1, 1, 3); // February, Monday, 3rd
        holidays.push({
            name: "Presidents' Day",
            month: presidentsDay.getMonth(),
            day: presidentsDay.getDate(),
            description: "Honors all US presidents, especially Washington and Lincoln"
        });
        
        // Mother's Day (2nd Sunday in May)
        const mothersDay = this.getNthWeekday(year, 4, 0, 2); // May, Sunday, 2nd
        holidays.push({
            name: "Mother's Day",
            month: mothersDay.getMonth(),
            day: mothersDay.getDate(),
            description: "Honors mothers and motherhood"
        });
        
        // Memorial Day (Last Monday in May)
        const memorialDay = this.getLastWeekday(year, 4, 1); // May, Monday
        holidays.push({
            name: "Memorial Day",
            month: memorialDay.getMonth(),
            day: memorialDay.getDate(),
            description: "Honors military personnel who died in service"
        });
        
        // Father's Day (3rd Sunday in June)
        const fathersDay = this.getNthWeekday(year, 5, 0, 3); // June, Sunday, 3rd
        holidays.push({
            name: "Father's Day",
            month: fathersDay.getMonth(),
            day: fathersDay.getDate(),
            description: "Honors fathers and fatherhood"
        });
        
        // Labor Day (1st Monday in September)
        const laborDay = this.getNthWeekday(year, 8, 1, 1); // September, Monday, 1st
        holidays.push({
            name: "Labor Day",
            month: laborDay.getMonth(),
            day: laborDay.getDate(),
            description: "Celebrates the contributions of workers"
        });
        
        // Columbus Day (2nd Monday in October)
        const columbusDay = this.getNthWeekday(year, 9, 1, 2); // October, Monday, 2nd
        holidays.push({
            name: "Columbus Day",
            month: columbusDay.getMonth(),
            day: columbusDay.getDate(),
            description: "Commemorates Christopher Columbus's arrival in the Americas"
        });
        
        // Thanksgiving (4th Thursday in November)
        const thanksgiving = this.getNthWeekday(year, 10, 4, 4); // November, Thursday, 4th
        holidays.push({
            name: "Thanksgiving Day",
            month: thanksgiving.getMonth(),
            day: thanksgiving.getDate(),
            description: "Day of giving thanks and feasting"
        });
        
        // Black Friday (Day after Thanksgiving)
        const blackFriday = new Date(thanksgiving);
        blackFriday.setDate(thanksgiving.getDate() + 1);
        holidays.push({
            name: "Black Friday",
            month: blackFriday.getMonth(),
            day: blackFriday.getDate(),
            description: "Major shopping day after Thanksgiving"
        });
        
        return holidays;
    }

    getNthWeekday(year, month, weekday, n) {
        // weekday: 0=Sunday, 1=Monday, ..., 6=Saturday
        const firstDay = new Date(year, month, 1);
        const firstWeekday = firstDay.getDay();
        const daysToAdd = (weekday - firstWeekday + 7) % 7 + (n - 1) * 7;
        return new Date(year, month, 1 + daysToAdd);
    }

    getLastWeekday(year, month, weekday) {
        // Get the last occurrence of a weekday in a month
        const lastDay = new Date(year, month + 1, 0); // Last day of month
        const lastWeekday = lastDay.getDay();
        const daysToSubtract = (lastWeekday - weekday + 7) % 7;
        return new Date(year, month, lastDay.getDate() - daysToSubtract);
    }

    renderCalendar() {
        const monthYearElement = document.getElementById('month-year');
        const calendarDaysElement = document.getElementById('calendar-days');
        
        // Update month/year display
        const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];
        monthYearElement.textContent = `${monthNames[this.currentMonth]} ${this.currentYear}`;

        // Clear previous days
        calendarDaysElement.innerHTML = '';

        // Get first day of month and number of days
        const firstDay = new Date(this.currentYear, this.currentMonth, 1);
        const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        // Add empty cells for days before the first day of the month
        for (let i = 0; i < startingDayOfWeek; i++) {
            const emptyElement = document.createElement('div');
            emptyElement.className = 'calendar-day empty-day';
            emptyElement.style.background = '#f8f9fa';
            calendarDaysElement.appendChild(emptyElement);
        }

        // Add days of the current month only
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(this.currentYear, this.currentMonth, day);
            const isToday = this.isToday(date);
            const dayElement = this.createDayElement(day, false, date, isToday);
            calendarDaysElement.appendChild(dayElement);
        }

        // Calculate remaining cells to fill the grid (ensure we have enough rows)
        const totalCells = calendarDaysElement.children.length;
        const remainingCells = Math.ceil(totalCells / 7) * 7 - totalCells;
        for (let i = 0; i < remainingCells; i++) {
            const emptyElement = document.createElement('div');
            emptyElement.className = 'calendar-day empty-day';
            emptyElement.style.background = '#f8f9fa';
            calendarDaysElement.appendChild(emptyElement);
        }
    }

    createDayElement(dayNumber, isOtherMonth, date, isToday = false) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        
        if (isOtherMonth) {
            dayElement.classList.add('other-month');
        }
        
        // Check if this is the selected date - if so, give it the "today" styling
        if (this.selectedDate && 
            date.getDate() === this.selectedDate.getDate() &&
            date.getMonth() === this.selectedDate.getMonth() &&
            date.getFullYear() === this.selectedDate.getFullYear()) {
            dayElement.classList.add('today');
        } else if (isToday && !this.selectedDate) {
            // Only show actual today as "today" if no date is selected
            dayElement.classList.add('today');
        }

        const dayNumberElement = document.createElement('div');
        dayNumberElement.className = 'day-number';
        dayNumberElement.textContent = dayNumber;
        dayElement.appendChild(dayNumberElement);

        // Add events for this day
        const dateKey = this.getDateKey(date);
        if (this.events[dateKey]) {
            const eventsContainer = document.createElement('div');
            eventsContainer.className = 'events-container';
            
            this.events[dateKey].forEach(event => {
                const eventDot = document.createElement('div');
                eventDot.className = 'event-dot';
                eventDot.title = event.text;
                eventsContainer.appendChild(eventDot);
            });
            
            dayElement.appendChild(eventsContainer);
        }

        // Add click event
        dayElement.addEventListener('click', () => {
            this.selectDate(date);
        });

        return dayElement;
    }

    isToday(date) {
        const today = new Date();
        return date.getDate() === today.getDate() &&
               date.getMonth() === today.getMonth() &&
               date.getFullYear() === today.getFullYear();
    }

    getDateKey(date) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }

    selectDate(date) {
        // Store the selected date
        this.selectedDate = date;
        
        // Re-render calendar to update styling
        this.renderCalendar();
        
        // Update today info
        this.updateTodayInfo(date);
    }

    updateTodayInfo(date) {
        const todayDetailsElement = document.getElementById('today-details');
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        
        const dateKey = this.getDateKey(date);
        const dayEvents = this.events[dateKey] || [];
        
        let html = `
            <div style="font-size: 1.1rem; font-weight: 600; color: #4a5568; margin-bottom: 15px;">
                ${date.toLocaleDateString('en-US', options)}
            </div>
        `;
        
        if (dayEvents.length > 0) {
            html += '<div style="margin-top: 15px;"><strong>Events:</strong></div>';
            dayEvents.forEach((event, index) => {
                html += `
                    <div class="event-item clickable-event" style="margin-top: 8px;" data-event-index="${index}">
                        <div class="event-text">${event.text}</div>
                        <div class="event-date">${event.time || 'All day'}</div>
                        ${event.description ? `<div style="color: #666666; font-size: 0.9rem; margin-top: 4px;">${event.description}</div>` : ''}
                    </div>
                `;
            });
        } else {
            html += '<div style="color: #666666; font-style: italic; margin-top: 15px;">No events scheduled</div>';
        }
        
        todayDetailsElement.innerHTML = html;
        
        // Add click listeners to events in day details
        const clickableEvents = todayDetailsElement.querySelectorAll('.clickable-event');
        clickableEvents.forEach(eventElement => {
            eventElement.addEventListener('click', () => {
                const eventIndex = parseInt(eventElement.getAttribute('data-event-index'));
                const event = dayEvents[eventIndex];
                this.editEvent(event);
            });
        });
    }

    bindEvents() {
        // Navigation buttons
        document.getElementById('prev-month').addEventListener('click', () => {
            this.currentMonth--;
            if (this.currentMonth < 0) {
                this.currentMonth = 11;
                this.currentYear--;
            }
            this.renderCalendar();
        });

        document.getElementById('next-month').addEventListener('click', () => {
            this.currentMonth++;
            if (this.currentMonth > 11) {
                this.currentMonth = 0;
                this.currentYear++;
            }
            this.renderCalendar();
        });

        // Add event button
        document.getElementById('add-event-btn').addEventListener('click', () => {
            this.openEventModal();
        });

        // Add holidays button
        document.getElementById('add-holidays-btn').addEventListener('click', () => {
            const holidaysAdded = localStorage.getItem('holidaysAdded');
            if (holidaysAdded) {
                alert('Holidays have already been added to your calendar!');
                return;
            }
            this.addPresetHolidays();
            this.renderCalendar();
            this.loadEvents();
        });

        // Reset events button
        document.getElementById('reset-events-btn').addEventListener('click', () => {
            this.resetEvents();
        });

        // Modal events
        document.getElementById('close-modal').addEventListener('click', () => {
            this.closeEventModal();
        });

        document.getElementById('cancel-event').addEventListener('click', () => {
            this.closeEventModal();
        });

        document.getElementById('delete-event').addEventListener('click', () => {
            this.deleteEvent();
        });

        // Form submission
        document.getElementById('event-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveEvent();
        });

        // Close modal when clicking outside
        document.getElementById('event-modal').addEventListener('click', (e) => {
            if (e.target.id === 'event-modal') {
                this.closeEventModal();
            }
        });
    }

    openEventModal(eventToEdit = null) {
        const modal = document.getElementById('event-modal');
        const dateInput = document.getElementById('event-date');
        const titleInput = document.getElementById('event-title');
        const timeInput = document.getElementById('event-time');
        const descriptionInput = document.getElementById('event-description');
        const modalTitle = modal.querySelector('h3');
        
        const deleteButton = document.getElementById('delete-event');
        
        if (eventToEdit) {
            // Edit mode
            this.editingEvent = eventToEdit;
            modalTitle.textContent = 'Edit Event';
            deleteButton.style.display = 'inline-block';
            
            // Fill form with existing data
            titleInput.value = eventToEdit.text;
            dateInput.value = eventToEdit.date.toISOString().split('T')[0];
            timeInput.value = eventToEdit.time === 'All day' ? '' : eventToEdit.time;
            descriptionInput.value = eventToEdit.description || '';
        } else {
            // Add mode
            this.editingEvent = null;
            modalTitle.textContent = 'Add New Event';
            deleteButton.style.display = 'none';
            
            // Set default date to selected date or today
            let defaultDate;
            if (this.selectedDate) {
                defaultDate = this.selectedDate;
            } else {
                defaultDate = new Date();
            }
            
            // Format date for input (YYYY-MM-DD)
            const formattedDate = defaultDate.toISOString().split('T')[0];
            dateInput.value = formattedDate;
            
            // Clear form
            titleInput.value = '';
            timeInput.value = '';
            descriptionInput.value = '';
        }
        
        // Show modal
        modal.style.display = 'block';
        titleInput.focus();
    }

    closeEventModal() {
        const modal = document.getElementById('event-modal');
        modal.style.display = 'none';
        this.editingEvent = null;
    }

    editEvent(event) {
        this.openEventModal(event);
    }

    deleteEvent() {
        if (!this.editingEvent) return;

        const originalDateKey = this.getDateKey(this.editingEvent.date);
        
        // Remove the event from the events array
        if (this.events[originalDateKey]) {
            this.events[originalDateKey] = this.events[originalDateKey].filter(event => 
                event.text !== this.editingEvent.text || 
                event.time !== this.editingEvent.time ||
                event.description !== this.editingEvent.description
            );
            
            // Remove empty date keys
            if (this.events[originalDateKey].length === 0) {
                delete this.events[originalDateKey];
            }
        }

        // Save to localStorage
        localStorage.setItem('calendarEvents', JSON.stringify(this.events));
        
        // Close modal
        this.closeEventModal();
        
        // Re-render calendar and events
        this.renderCalendar();
        this.loadEvents();
        
        // Update today info if there's a selected date
        if (this.selectedDate) {
            this.updateTodayInfo(this.selectedDate);
        }
    }

    saveEvent() {
        const title = document.getElementById('event-title').value.trim();
        const date = document.getElementById('event-date').value;
        const time = document.getElementById('event-time').value;
        const description = document.getElementById('event-description').value.trim();
        
        if (!title) return;

        const targetDate = new Date(date);
        const dateKey = this.getDateKey(targetDate);
        
        const eventData = {
            text: title,
            time: time || 'All day',
            description: description
        };

        if (this.editingEvent) {
            // Edit existing event
            const originalDateKey = this.getDateKey(this.editingEvent.date);
            
            // Remove from original date
            if (this.events[originalDateKey]) {
                this.events[originalDateKey] = this.events[originalDateKey].filter(event => 
                    event.text !== this.editingEvent.text || 
                    event.time !== this.editingEvent.time ||
                    event.description !== this.editingEvent.description
                );
                
                // Remove empty date keys
                if (this.events[originalDateKey].length === 0) {
                    delete this.events[originalDateKey];
                }
            }
            
            // Add to new date
            if (!this.events[dateKey]) {
                this.events[dateKey] = [];
            }
            this.events[dateKey].push(eventData);
        } else {
            // Add new event
            if (!this.events[dateKey]) {
                this.events[dateKey] = [];
            }
            this.events[dateKey].push(eventData);
        }

        // Save to localStorage
        localStorage.setItem('calendarEvents', JSON.stringify(this.events));
        
        // Close modal
        this.closeEventModal();
        
        // Re-render calendar and events
        this.renderCalendar();
        this.loadEvents();
        this.updateTodayInfo(targetDate);
    }

    resetEvents() {
        // Clear all events including holidays
        this.events = {};
        
        // Clear localStorage and holidays flag
        localStorage.removeItem('calendarEvents');
        localStorage.removeItem('holidaysAdded');
        
        // Re-render calendar and events
        this.renderCalendar();
        this.loadEvents();
        
        // Update today info if there's a selected date
        if (this.selectedDate) {
            this.updateTodayInfo(this.selectedDate);
        }
    }

    loadEvents() {
        const eventsListElement = document.getElementById('events-list');
        eventsListElement.innerHTML = '';

        // Get all events for the current month
        const currentMonthEvents = [];
        
        Object.keys(this.events).forEach(dateKey => {
            const [year, month, day] = dateKey.split('-');
            if (parseInt(year) === this.currentYear && parseInt(month) - 1 === this.currentMonth) {
                this.events[dateKey].forEach(event => {
                    currentMonthEvents.push({
                        date: new Date(this.currentYear, this.currentMonth, parseInt(day)),
                        ...event
                    });
                });
            }
        });

        // Sort events by date
        currentMonthEvents.sort((a, b) => a.date - b.date);

        // Display events
        if (currentMonthEvents.length === 0) {
            eventsListElement.innerHTML = '<div style="color: #718096; font-style: italic;">No events this month</div>';
            return;
        }

        currentMonthEvents.forEach(event => {
            const eventElement = document.createElement('div');
            eventElement.className = 'event-item';
            eventElement.innerHTML = `
                <div class="event-date">${event.date.toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric' 
                })} - ${event.time}</div>
                <div class="event-text">${event.text}</div>
                ${event.description ? `<div style="color: #666666; font-size: 0.9rem; margin-top: 4px;">${event.description}</div>` : ''}
            `;
            
            // Add click event to edit
            eventElement.addEventListener('click', () => {
                this.editEvent(event);
            });
            
            eventsListElement.appendChild(eventElement);
        });
    }
}

// Initialize calendar when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new Calendar();
});

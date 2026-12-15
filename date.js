const dayjs = require('dayjs');

// Today's date as "YYYY-MM-DD"
function todayString() {
    return dayjs().format('YYYY-MM-DD');
}

// Turns a due date like "2026-12-20" into "Due in 5 days", "Overdue by 2 days", etc.
function dueLabel(dueOn) {
    const today = dayjs().startOf('day');
    const days = dayjs(dueOn).diff(today, 'day');

    if (days < -1) {
        return `Overdue by ${days * -1} days`;
    } else if (days === -1) {
        return 'Overdue by 1 day';
    } else if (days === 0) {
        return 'Due today';
    } else if (days === 1) {
        return 'Due tomorrow';
    } else {
        return `Due in ${days} days`;
    }
}

module.exports = {todayString, dueLabel};
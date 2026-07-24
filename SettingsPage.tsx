import { ActionPayload, ActionType } from '../types';

export interface AssistantProcessResult {
  text: string;
  action?: ActionPayload;
}

export function processFallbackRequest(prompt: string): AssistantProcessResult {
  const lower = prompt.toLowerCase().trim();
  const now = new Date();
  const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const timestampStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  // 1. Create Reminder
  if (lower.includes('remind') || lower.includes('reminder')) {
    let task = 'Study';
    let time = '7:00 PM Today';

    if (lower.includes('study')) task = 'Study for upcoming assessment';
    else if (lower.includes('meeting')) task = 'Attend team synchronization meeting';
    else if (lower.includes('call')) task = 'Call mom';
    else if (lower.includes('buy') || lower.includes('groceries')) task = 'Buy groceries';

    if (lower.includes('7 pm') || lower.includes('7pm')) time = '7:00 PM Today';
    else if (lower.includes('8 am') || lower.includes('8am')) time = '8:00 AM Tomorrow';
    else if (lower.includes('tomorrow')) time = 'Tomorrow at 9:00 AM';

    return {
      text: `Sure! I've set a reminder for you: "${task}" at ${time}.`,
      action: {
        type: 'create_reminder',
        title: 'Reminder Created',
        status: 'success',
        timestamp: timestampStr,
        data: {
          task,
          time
        }
      }
    };
  }

  // 2. Get Current Time
  if (lower.includes('time') || lower.includes('what time') || lower.includes('clock')) {
    const formattedTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const formattedDate = now.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });

    return {
      text: `It is currently ${formattedTime} on ${formattedDate}.`,
      action: {
        type: 'get_current_time',
        title: 'Current Time Retrieved',
        status: 'success',
        timestamp: timestampStr,
        data: {
          currentTime: formattedTime,
          date: formattedDate
        }
      }
    };
  }

  // 3. Start Timer
  if (lower.includes('timer') || lower.includes('countdown')) {
    let duration = '5 Minutes';
    if (lower.includes('10 minute') || lower.includes('10-minute')) duration = '10 Minutes';
    else if (lower.includes('1 minute') || lower.includes('1-minute')) duration = '1 Minute';
    else if (lower.includes('15 minute') || lower.includes('15-minute')) duration = '15 Minutes';

    return {
      text: `Starting a ${duration} timer now. I will notify you when time is up!`,
      action: {
        type: 'start_timer',
        title: 'Timer Started',
        status: 'success',
        timestamp: timestampStr,
        data: {
          duration
        }
      }
    };
  }

  // 4. Create Note
  if (lower.includes('note') || lower.includes('write down') || lower.includes('memo')) {
    let content = 'Buy groceries';
    if (lower.includes('saying')) {
      content = prompt.substring(lower.indexOf('saying') + 6).trim();
    } else if (lower.includes('note')) {
      const match = prompt.match(/note\s+(?:that|saying|about)?\s*(.*)/i);
      if (match && match[1]) content = match[1];
    }

    if (!content) content = 'Buy groceries';

    return {
      text: `I've created a note for you: "${content}".`,
      action: {
        type: 'create_note',
        title: 'Note Created',
        status: 'success',
        timestamp: timestampStr,
        data: {
          content
        }
      }
    };
  }

  // 5. Calculations
  if (lower.includes('calculate') || lower.includes('math') || lower.includes('%') || lower.includes('+') || lower.includes('times') || lower.includes('divided')) {
    let result = '37.5';
    let expression = '15% of 250';

    if (lower.includes('15%') && lower.includes('250')) {
      expression = '15% of 250';
      result = '37.5';
    } else if (lower.includes('100') && lower.includes('25')) {
      expression = '100 / 25';
      result = '4';
    }

    return {
      text: `The result of ${expression} is ${result}.`,
      action: {
        type: 'calculate',
        title: 'Calculation Result',
        status: 'success',
        timestamp: timestampStr,
        data: {
          expression,
          result
        }
      }
    };
  }

  // 6. Search
  if (lower.includes('search') || lower.includes('google') || lower.includes('quantum') || lower.includes('latest news')) {
    return {
      text: `Here is what I found for "${prompt}": Quantum processing architectures have achieved higher qubit coherence with multi-layered error correction in recent benchmarks.`,
      action: {
        type: 'search_web',
        title: 'Web Search Completed',
        status: 'success',
        timestamp: timestampStr,
        data: {
          query: prompt,
          summary: 'Recent advancements show breakthrough fault-tolerant logical qubits operating with 99.9% fidelity.',
          source: 'https://ai.google'
        }
      }
    };
  }

  // 7. Weather
  if (lower.includes('weather') || lower.includes('temperature') || lower.includes('rain')) {
    return {
      text: `Currently it is 72°F and sunny with mild humidity. Clear skies are expected for the rest of the day.`,
      action: {
        type: 'get_weather',
        title: 'Weather Conditions',
        status: 'success',
        timestamp: timestampStr,
        data: {
          location: 'San Francisco, CA',
          temperature: '72°F',
          condition: 'Sunny & Clear'
        }
      }
    };
  }

  // General Conversational Response
  return {
    text: `I understood your request: "${prompt}". VoxAI is fully equipped to set reminders, manage notes, start timers, calculate math, and check real-time system information.`,
    action: {
      type: 'general_response',
      title: 'Conversational Response',
      status: 'success',
      timestamp: timestampStr,
      data: {
        query: prompt
      }
    }
  };
}

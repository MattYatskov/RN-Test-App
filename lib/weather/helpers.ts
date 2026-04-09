export const apiRoot = 'https://api.openweathermap.org';

export const titleCase = (value: string) =>
  value.replace(/\b\w/g, (letter) => letter.toUpperCase());

export const requestJson = async <ResponseType>(url: string) => {
  const response = await fetch(url);

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Weather request failed.');
  }

  return (await response.json()) as ResponseType;
};

export const createDateKey = (timestamp: number, timezoneOffset: number) => {
  const date = new Date((timestamp + timezoneOffset) * 1000);
  const year = date.getUTCFullYear();
  const month = `${date.getUTCMonth() + 1}`.padStart(2, '0');
  const day = `${date.getUTCDate()}`.padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export const createCoordinatesKey = (lat: number, lon: number) =>
  `coords:${lat.toFixed(2)},${lon.toFixed(2)}`;

export const getWeatherIconUrl = (iconCode: string) =>
  `https://openweathermap.org/img/wn/${iconCode}@4x.png`;

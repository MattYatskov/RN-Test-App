export type CurrentWeatherResponse = {
  coord: {
    lat: number;
    lon: number;
  };
  weather: {
    main: string;
    description: string;
    icon: string;
  }[];
  main: {
    temp: number;
    feels_like: number;
    pressure: number;
    humidity: number;
  };
  visibility: number;
  wind: {
    speed: number;
  };
  clouds: {
    all: number;
  };
  sys: {
    country?: string;
    sunrise: number;
    sunset: number;
  };
  timezone: number;
  name: string;
  dt: number;
};

export type ForecastResponse = {
  list: {
    dt: number;
    main: {
      temp: number;
      temp_min: number;
      temp_max: number;
      humidity: number;
    };
    weather: {
      main: string;
      description: string;
      icon: string;
    }[];
    wind: {
      speed: number;
    };
    pop?: number;
  }[];
  city: {
    timezone: number;
    name: string;
    country?: string;
  };
};

export type GeocodeResponse = {
  name: string;
  lat: number;
  lon: number;
  country?: string;
  state?: string;
}[];

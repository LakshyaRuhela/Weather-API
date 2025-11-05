const userTab = document.querySelector("[data-userWeather]");
const searchTab = document.querySelector("[data-searchWeather]");
const userContainer = document.querySelector(".weather-container");
const grantAccessContainer = document.querySelector(".grant-location-container");
const searchForm = document.querySelector("[data-searchForm]");
const loadingScreen = document.querySelector(".loading-container");
const userInfoContainer = document.querySelector(".user-info-container");

// initial stuffs
let currentTab = userTab; // initail at user tab
const API_KEY = "46fc97358c2273a8dfd9d34350f8383b";
currentTab.classList.add("current-tab"); // to highlight the curr tab
getFromSessionStorage(); // Initially tried to get coordinates from session storage


// function to render weather info dynamically
function renderWeatherInfo(weatherInfo) {
  // firstly fetch elements
  const cityName = document.querySelector("[data-cityName]");
  const countryIcon = document.querySelector("[data-countryIcon]");
  const desc = document.querySelector("[data-weatherDesc]");
  const weatherIcon = document.querySelector("[data-weatherIcon]");
  const temp = document.querySelector("[data-temp]");
  const windSpeed = document.querySelector("[data-windSpeed]");
  const humidity = document.querySelector("[data-humidity]");
  const cloudiness = document.querySelector("[data-cloudiness]");
  // fetch values from weatherINFO and put it in UI elements
  // optional chaining parameter = agr data h  to provide kareag wrna undefined
  cityName.innerText = weatherInfo?.name;
  countryIcon.src = `https://flagcdn.com/144x108/${weatherInfo?.sys?.country.toLowerCase()}.png`; // take flag icon from flagcdn link
  desc.innerText = weatherInfo?.weather?.[0]?.description;
  weatherIcon.src = `http://openweathermap.org/img/w/${weatherInfo?.weather?.[0]?.icon}.png`; // take weather icon from open weathermap link
  temp.innerText = weatherInfo?.main?.temp;
  windSpeed.innerText = weatherInfo?.wind?.speed;
  humidity.innerText = weatherInfo?.main?.humidity;
  cloudiness.innerText = weatherInfo?.clouds?.all;

}

// function to fetch coordinates and do API call
async function fetchUserWeatherInfo(coordinates) {
  let { lat, lon } = coordinates; // fetch latitude , longitude from coordinates
  // make grant access contianer invisble
  grantAccessContainer.classList.remove("active");
  // make loader visible
  loadingScreen.classList.add("active");

  // API CALL
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    );
    const data = await response.json(); // parse api data
    loadingScreen.classList.remove("active"); // remove loader
    userInfoContainer.classList.add("active"); // show data (output of API call)
    renderWeatherInfo(data); // function to render the weather data dynamically
  } catch (err) {
    loadingScreen.classList.remove("active");
  }
}

// function getFromSessionStorage too get coordinates from session local storage
function getFromSessionStorage() {
  const localCoordinates = sessionStorage.getItem("user-coordinates");
  if (!localCoordinates) {
    // if local coordinates not present
    grantAccessContainer.classList.add("active"); // get it from user location
  } else {
    // if already Present
    const coordinates = JSON.parse(localCoordinates);
    fetchUserWeatherInfo(coordinates); // fetch data of that particular coordinates
  }
}

// handle Tab shifting work
function switchTab(clickedTab) {
  if (clickedTab != currentTab) {
    // if they both are differnt
    currentTab.classList.remove("current-tab");
    currentTab = clickedTab;
    currentTab.classList.add("current-tab");

    // for Actually switching between tabs
    if (!searchTab.classList.contains("active")) {
      // if Search Tab was not visible , then make it visible
      userInfoContainer.classList.remove("active"); // remove user info
      grantAccessContainer.classList.remove("active"); // remove grant access container (location)
      searchForm.classList.add("active"); // for visible search form
    } else {
      // if it was on search tab initailly , then switch to user tab and make it visible
      searchForm.classList.remove("active");
      userInfoContainer.classList.remove("active");
      getFromSessionStorage(); // function to call local location of user coordinates
    }
  }
}
 // giving the data of clicked tab
userTab.addEventListener("click", () => {
  // pass clicked tab as input
  switchTab(userTab);
});
searchTab.addEventListener("click", () => {
  // pass clicked tab as input
  switchTab(searchTab);
});



// function to get current Position values i.e, latitude and longitude
function showPosition(position){
  const userCoordinates = {
    lat: position.coords.latitude,
    lon : position.coords.longitude,
  };
  sessionStorage.setItem("user-coordinates", JSON.stringify(userCoordinates)); // set location coordinates in session storage 
  fetchUserWeatherInfo(userCoordinates); // to show weather data in UI 
}
// function to get location
function getLocation(){
  if(navigator.geolocation){
    navigator.geolocation.getCurrentPosition(showPosition);
  }else{
    //Alert promt geolocation not supported
  }
}
// grant access location
const grantAccessButton = document.querySelector("[data-grantAccess]");
grantAccessButton.addEventListener("click", getLocation); // pass the function not call

// Search form
// function to fetch data on basis of cityname
async function fetchWeatherInfo(city){
  loadingScreen.classList.add("active"); // start loader
  userInfoContainer.classList.remove("active"); // hide previous weather
  grantAccessContainer.classList.remove("active");
  try{
    const response =await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );
    const data = await response.json();
    loadingScreen.classList.remove("active");
    userInfoContainer.classList.add("active");
    renderWeatherInfo(data); // render data = function call

  }catch(err){
    loadingScreen.classList.remove("active");
  }

}
//form input
const searchInput = document.querySelector("[data-searchInput]");
searchForm.addEventListener("submit", (event)=>{
  event.preventDefault(); // to stop form default behavior
  let cityName = searchInput.value;

  if(cityName == ""){
    return;
  }else{
    fetchWeatherInfo(cityName);
  }
})
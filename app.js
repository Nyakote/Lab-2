
const defaultPlanets  = [
  {
    name: 'Меркурій',
    image: 'https://upload.wikimedia.org/wikipedia/commons/4/4a/Mercury_in_true_color.jpg',
    description: 'Найменша планета Сонячної системи та найближча до Сонця.',
    details: {
      temperature: 'Вдень до 430°C, вночі до -180°C',
      mass: '3.3011×10^23 кг',
      distance: 'Від Сонця: 57.9 млн км',
      discovery: 'Відома з давнини',
      atmosphere: 'Майже відсутня',
      satellites: 'Немає',
      missions: ['Mariner 10', 'MESSENGER', 'BepiColombo']
    }
  },
  {
    name: 'Венера',
    image: 'https://upload.wikimedia.org/wikipedia/commons/e/e5/Venus-real_color.jpg',
    description: 'Друга планета від Сонця, відома своєю густою атмосферою.',
    details: {
      temperature: 'Середня близько 464°C',
      mass: '4.8675×10^24 кг',
      distance: 'Від Сонця: 108.2 млн км',
      discovery: 'Відома з давнини',
      atmosphere: 'Вуглекислий газ, азот',
      satellites: 'Немає',
      missions: ['Venera', 'Magellan', 'Venus Express']
    }
  },
  {
    name: 'Земля',
    image: 'https://upload.wikimedia.org/wikipedia/commons/9/97/The_Earth_seen_from_Apollo_17.jpg',
    description: 'Наша рідна планета, єдина відома з життям.',
    details: {
      temperature: 'Середня близько 15°C',
      mass: '5.97237×10^24 кг',
      distance: 'Від Сонця: 149.6 млн км',
      discovery: 'Не застосовується',
      atmosphere: 'Азот, кисень та інші гази',
      satellites: 'Місяць',
      missions: ['Apollo', 'Міжнародна космічна станція']
    }
  }
];

let planets = JSON.parse(localStorage.getItem('planets')) || [];
let apiPlanets = [];
let displayedPlanets = [...defaultPlanets, ...planets];

function renderPlanets() {
    const grid = document.getElementById('planetGrid');
    grid.innerHTML = '';

    displayedPlanets.forEach((planet, index) => {
        const col = document.createElement('ion-col');
        col.setAttribute('size', '12');
        col.setAttribute('size-md', '4');

        col.innerHTML = `
            <ion-card button="true" onclick="showPlanet(${index})">
                <img src="${planet.image}" alt="${planet.name}">
                <ion-card-header>
                    <ion-card-title>${planet.name}</ion-card-title>
                </ion-card-header>
                <ion-card-content>${planet.description}</ion-card-content>
            </ion-card>
        `;

        grid.appendChild(col);
    });
}

renderPlanets();

document.querySelectorAll('#addPlanetModal ion-input, #addPlanetModal ion-textarea')
    .forEach(field => field.value = '');

function showHome() {
    document.getElementById('homePage').classList.remove('hidden');
    document.getElementById('detailPage').classList.add('hidden');
}

const modal = document.getElementById('addPlanetModal');
const addButton = document.getElementById('addPlanetButton');
const closeButton = document.getElementById('closeModalButton');

addButton.addEventListener('click', () => {
    modal.present();
});

closeButton.addEventListener('click', () => {
    modal.dismiss();
});

async function fetchPlanetDetails(id) {
    const url = `https://university-api-alpha.vercel.app/api/planets/${id}`;

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        console.log('Детальна інформація про планету:', data);

        return data;

    } catch (error) {
        console.error('Помилка отримання деталей планети:', error);
        return null;
    }
}

async function showPlanet(index) {
    const planet = displayedPlanets[index];

    if (planet.id) {
        const details = await fetchPlanetDetails(planet.id);

      if (details) {
    planet.name = details.name;
    planet.image = details.imgSrc.img;
    planet.description = details.description;

    planet.details = {
        mass: details.basicDetails.mass,
        volume: details.basicDetails.volume,
        source: details.source,
        wikiLink: details.wikiLink,
        imageDescription: details.imgSrc.imgDescription
    };
}
    }

    document.getElementById('homePage').classList.add('hidden');
    document.getElementById('detailPage').classList.remove('hidden');

    document.getElementById('crumbPlanet').textContent = planet.name;
    document.getElementById('detailImage').src = planet.image;
    document.getElementById('detailImage').alt = planet.name;
    document.getElementById('detailName').textContent = planet.name;
    document.getElementById('detailDescription').textContent = planet.description;

    console.log('Дані планети для відображення:', planet);
    const d = planet.details;
    const sourceElement = document.getElementById('detailSource');
    if (d.wikiLink) {
    sourceElement.innerHTML =
        `<a href="${d.wikiLink}" target="_blank">Джерело: ${d.source}</a>`;
} else {
    sourceElement.textContent = '';
}

   document.getElementById('detailChips').innerHTML = `
    ${d.mass ? `
        <ion-chip color="success">
            <ion-label>Маса: ${d.mass}</ion-label>
        </ion-chip>
    ` : ''}

    ${d.volume ? `
        <ion-chip color="tertiary">
            <ion-label>Об'єм: ${d.volume}</ion-label>
        </ion-chip>
    ` : ''}
`   ;
const atmosphereAccordion = document.querySelector(
    'ion-accordion[value="atmosphere"]'
);

const satellitesAccordion = document.querySelector(
    'ion-accordion[value="satellites"]'
);

const missionsAccordion = document.querySelector(
    'ion-accordion[value="missions"]'
);

atmosphereAccordion.style.display = d.atmosphere ? '' : 'none';
satellitesAccordion.style.display = d.satellites ? '' : 'none';
missionsAccordion.style.display = d.missions?.length ? '' : 'none';

document.getElementById('detailAtmosphere').textContent = d.atmosphere || '';
document.getElementById('detailSatellites').textContent = d.satellites || '';
document.getElementById('detailMissions').textContent =
    d.missions?.join(', ') || '';
}

const saveButton = document.getElementById('savePlanetButton');

saveButton.addEventListener('click', () => {

    const name = document.getElementById('planetName').value;
    const image = document.getElementById('planetImage').value;
    const description = document.getElementById('planetDescription').value;

    const temperature = document.getElementById('planetTemperature').value;
    const mass = document.getElementById('planetMass').value;
    const atmosphere = document.getElementById('planetAtmosphere').value;

    const satellites = document.getElementById('planetSatellites').value;
    const missions = document.getElementById('planetMissions').value;

    if (!name.trim() || !image.trim() || !description.trim()) {
        alert('Заповніть назву, зображення та опис планети!');
        return;
    }

    const newPlanet = {
        name: name,
        image: image,
        description: description,

        details: {
            temperature: temperature,
            mass: mass,
            distance: 'Невідомо',
            discovery: 'Невідомо',
            atmosphere: atmosphere,
            satellites: satellites,
            missions: missions.split(',').map(item => item.trim())
        }
    };
    planets.push(newPlanet);
localStorage.setItem('planets', JSON.stringify(planets));

displayedPlanets = [...apiPlanets, ...planets];

renderPlanets();
    modal.dismiss();

});

const sortSelect = document.getElementById('sortSelect');

sortSelect.addEventListener('ionChange', (event) => {
    const sortType = event.detail.value;

    if (sortType === 'name-asc') {
        displayedPlanets.sort((a, b) =>
            a.name.localeCompare(b.name, 'uk')
        );
    }

    if (sortType === 'name-desc') {
        displayedPlanets.sort((a, b) =>
            b.name.localeCompare(a.name, 'uk')
        );
    }

    renderPlanets();
});


const planetLoader = document.getElementById('planetLoader');

async function fetchPlanetsData() {
    const url = 'https://university-api-alpha.vercel.app/api/planets';

    try {
        await planetLoader.present();

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        apiPlanets = data.map(planet => ({
         id: planet.id,
         name: planet.name,
         image: planet.imgSrc.img,
            description: planet.description,
           details: {
                 mass: planet.basicDetails.mass,
                 volume: planet.basicDetails.volume,
                 source: planet.source,
                 wikiLink: planet.wikiLink,
                 imageDescription: planet.imgSrc.imgDescription
}
        }));

        displayedPlanets = [...apiPlanets, ...planets];

        renderPlanets();

    } catch (error) {
        console.error('Помилка при отриманні даних:', error);

    } finally {
        await planetLoader.dismiss();
    }
}

fetchPlanetsData();

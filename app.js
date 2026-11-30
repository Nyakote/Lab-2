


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

let displayedPlanets = [...planets];

const API_URL = '/api/planets';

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
    try {
        planetLoader.message = 'Завантаження деталей...';
        await planetLoader.present();

        const response = await fetch(`${API_URL}/${id}`);

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        return mapPlanet(data);

    } catch (error) {
        console.error('Помилка отримання деталей:', error);

        await showError(
            'Не вдалося завантажити деталі планети'
        );

        return null;

    } finally {
        await planetLoader.dismiss();
    }
}

async function showPlanet(index) {
    let planet = displayedPlanets[index];

    if (!planet) return;

    if (planet.id != null) {
        const updatedPlanet =
            await fetchPlanetDetails(planet.id);

        if (updatedPlanet) {
            planet = updatedPlanet;
        }
    }

    document.getElementById('homePage')
        .classList.add('hidden');

    document.getElementById('detailPage')
        .classList.remove('hidden');

    document.getElementById('crumbPlanet')
        .textContent = planet.name;

    document.getElementById('detailName')
        .textContent = planet.name;

    document.getElementById('detailDescription')
        .textContent = planet.description;

    const image = document.getElementById('detailImage');

    image.src = planet.image || '';
    image.alt = planet.name;
    image.style.display = planet.image ? '' : 'none';

    const d = planet.details || {};

    const imageDescription = document.getElementById(
        'detailImageDescription'
    );

    imageDescription.textContent = d.imageDescription || '';

    imageDescription.style.display =
        d.imageDescription ? '' : 'none';

    const source = document.getElementById('detailSource');

    source.replaceChildren();

    if (d.wikiLink) {
        const link = document.createElement('a');

        link.href = d.wikiLink;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = `Джерело: ${d.source || d.wikiLink}`;

        source.appendChild(link);

    } else {
        source.textContent = d.source || '';
    }

    source.style.display =
        d.source || d.wikiLink ? '' : 'none';

    const chips = document.getElementById('detailChips');

    chips.replaceChildren();

    function addChip(label, value, color) {
        if (!value) return;

        const chip = document.createElement('ion-chip');
        chip.setAttribute('color', color);

        const ionLabel = document.createElement('ion-label');

        ionLabel.textContent = `${label}: ${value}`;

        chip.appendChild(ionLabel);
        chips.appendChild(chip);
    }

    addChip('Маса', d.mass, 'success');
    addChip("Об'єм", d.volume, 'tertiary');

    chips.style.display =
        chips.childElementCount ? '' : 'none';

    const accordionGroup =
        document.querySelector('ion-accordion-group');

    if (accordionGroup) {
        accordionGroup.style.display = 'none';
    }
}

const saveButton =
    document.getElementById('savePlanetButton');

saveButton.addEventListener('click', async () => {

    const getValue = id =>
        (document.getElementById(id).value || '').trim();

    const name = getValue('planetName');
    const image = getValue('planetImage');
    const description = getValue('planetDescription');

    const mass = getValue('planetMass');
    const volume = getValue('planetVolume');
    const source = getValue('planetSource');
    const wikiLink = getValue('planetWikiLink');

    const imageDescription =
        getValue('planetImageDescription');

    if (!name || !image || !description) {
        await showError(
            'Заповніть назву, зображення та опис планети!'
        );

        return;
    }

    const newPlanet = {
        name: name,
        image: image,
        description: description,

        details: {
            mass: mass,
            volume: volume,
            source: source,
            wikiLink: wikiLink,
            imageDescription: imageDescription
        }
    };

    planets.push(newPlanet);

    localStorage.setItem(
        'planets',
        JSON.stringify(planets)
    );

    displayedPlanets = [...apiPlanets, ...planets];

    renderPlanets();

    document.querySelectorAll(
        '#addPlanetModal ion-input, #addPlanetModal ion-textarea'
    ).forEach(field => {
        field.value = '';
    });

    await modal.dismiss();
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
    try {
        planetLoader.message = 'Завантаження планет...';
        await planetLoader.present();

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        apiPlanets = data.map(mapPlanet);

        displayedPlanets = [...apiPlanets, ...planets];

        renderPlanets();

    } catch (error) {
        console.error('Помилка отримання планет:', error);

        displayedPlanets = [...apiPlanets, ...planets];
        renderPlanets();

        await showError('Не вдалося завантажити дані');

    } finally {
        await planetLoader.dismiss();
    }
}

fetchPlanetsData();

async function showError(message) {
    const toast = document.getElementById('errorToast');

    toast.message = message;
    await toast.present();
}

function mapPlanet(planet) {
    return {
        id: planet.id,
        name: planet.name,
        image: planet.imgSrc?.img || '',
        description: planet.description || '',

        details: {
            mass: planet.basicDetails?.mass || '',
            volume: planet.basicDetails?.volume || '',
            source: planet.source || '',
            wikiLink: planet.wikiLink || '',
            imageDescription:
                planet.imgSrc?.imgDescription || ''
        }
    };
}

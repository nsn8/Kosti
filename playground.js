document.addEventListener('DOMContentLoaded', function() {
    let rollButton = document.querySelector('#rollButton')
    rollButton.addEventListener('click', function(event) {
        let rollCount = getRollCount()

        if (rollCount == 0) {
            alert('У вас не осталось бросков. Выберите, куда записать результат')
            return
        }

        console.log("rollin' baby")

        let dices = document.querySelectorAll('.dice')

        dices.forEach((dice) => {
            if (!dice.classList.contains('dice-selected')) {
                setDiceBackground(dice)
            }
        })

        let tableValues = parseTable()
        let diceValues = parseDiceValues()

        let announcedInput = document.querySelector('.number-input-announcing');
        let announced = '';

        if (announcedInput) {
            announced = announcedInput.id;
        }

        getTableOpportunities(tableValues, diceValues, announced)

        rollCount--
        setRollCount(rollCount)
    })

    let announceButton = document.querySelector('#announceButton')
    announceButton.addEventListener('click', function() {
        let confirmation = confirm('Вы действительно хотите наявить комбинацию?')

        if (!confirmation) {
            return
        }

        resetTable(false)

        alert('Выберите комбинацию')

        addListenerToAnnounceColumn()
    })

    let dices = document.querySelectorAll('.dice')

    dices.forEach((dice) => {
        dice.addEventListener('click', function() {    
            let rollCount = getRollCount()
            if (rollCount == 3) {
                alert('Сначала сделайте первый бросок')
                return
            }

            if (this.classList.contains('dice-selected')) {
                this.classList.remove('dice-selected')
    
                return
            }
    
            this.classList.add('dice-selected')
        }) 
    })
})

function getAnnounceValue() 
{

}

function getDiceValue() 
{
    const minCeiled = 1;
    const maxFloored = 7;
    return Math.floor(Math.random() * (maxFloored - minCeiled) + minCeiled);
}

function setDiceBackground(dice) 
{
    let value = getDiceValue()

    let url = `url(${value}.png)`

    dice.style.backgroundImage = url
}

function parseTable() 
{
    let columns = ['Down', 'Free', 'Up', 'Announce']
    let rows = ['ones', 'twos', 'threes', 'fours', 'fives', 'sixes', 'maximum', 'minimum', 'street', 'full', 'care', 'yamb', 'sum', 'reward', 'mult', 'total']

    let values = {}

    rows.forEach((row) => {
        columns.forEach((column) => {
            let key = `${row}${column}`

            values[key] = document.querySelector(`#${key}`).value
        })
    })

    return values
}

function getRollCount() 
{
    return parseInt(document.querySelector('#rollCount').innerHTML)
}

function setRollCount(rollCount) 
{
    document.querySelector('#rollCount').innerHTML = rollCount
}

function parseDiceValues() 
{
    let dice1 = document.querySelector('#dice-1')
    let url1 = dice1.style.backgroundImage
    let dice1Value = url1.match(/\d+/)[0]
   
    let dice2 = document.querySelector('#dice-2')
    let url2 = dice2.style.backgroundImage
    let dice2Value = url2.match(/\d+/)[0]

    let dice3 = document.querySelector('#dice-3')
    let url3 = dice3.style.backgroundImage
    let dice3Value = url3.match(/\d+/)[0]

    let dice4 = document.querySelector('#dice-4')
    let url4 = dice4.style.backgroundImage
    let dice4Value = url4.match(/\d+/)[0]

    let dice5 = document.querySelector('#dice-5')
    let url5 = dice5.style.backgroundImage
    let dice5Value = url5.match(/\d+/)[0]

    return {
        dice1: dice1Value,
        dice2: dice2Value,
        dice3: dice3Value,
        dice4: dice4Value,
        dice5: dice5Value,
    }
}

function getTableOpportunities(tableValues, diceValues, announceCell = '')
{
    console.log(diceValues)
    let http = new XMLHttpRequest();
    let url = 'php.php';

    tableValues = JSON.stringify(tableValues)
    diceValues = JSON.stringify(diceValues)
    //let announced = !!announceCell;

    let params = `tableValues=${tableValues}&diceValues=${diceValues}`//&announced=${announced}&announcedCell=${announceCell}

    http.open('POST', url, true);

    http.setRequestHeader('Content-type', 'application/x-www-form-urlencoded');

    http.onreadystatechange = function() {
        if(http.readyState == 4 && http.status == 200) {
            let tableOpportunities = JSON.parse(http.responseText)
            paintTable(tableOpportunities, announceCell)
        }
    }
    http.send(params);
}

function addListenerToAnnounceColumn() 
{
    let announcing = document.querySelectorAll('.number-input-announcing')

    announcing.forEach((announce) => {
        announce.addEventListener('click', function() {
            let confirmation = confirm('Подтвердите наявление')

            if (confirmation) {
                let combination = this.id
                let value = this.value
                resetAnnounce(combination)
                this.classList.add('number-input-announcing')
            }
        })
    })
}

function resetAnnounce(except)
{
    let opportunities = document.querySelectorAll('.number-input-announcing')

    opportunities.forEach((opportunity) => {
        if (opportunity.id == except ) {
            return;
        }

        opportunity.classList.remove('number-input-announcing')
        opportunity.value = ''

        let elementWithoutListener = opportunity.cloneNode(true)
        opportunity.replaceWith(elementWithoutListener)
    })
}

function resetTable(resetAnnounce = true) 
{
    let opportunities = document.querySelectorAll('.number-input-possible')

    opportunities.forEach((opportunity) => {
        opportunity.classList.remove('number-input-possible')

        if (!resetAnnounce && opportunity.classList.contains('announceColumn') && !opportunity.classList.contains('number-input-confirmed')) 
        {
            opportunity.classList.add('number-input-announcing')

            let elementWithoutListener = opportunity.cloneNode(true)
            opportunity.replaceWith(elementWithoutListener)
            
            return
        }

        if (!opportunity.classList.contains('number-input-confirmed')) {
            opportunity.value = ''
        }

        let elementWithoutListener = opportunity.cloneNode(true)
        opportunity.replaceWith(elementWithoutListener)
    })
}

function paintTable(tableOpportunities, announcedCell)
{
    resetTable()
    if (!announcedCell) {
        paintDownColumn(tableOpportunities);
        paintFreeColumn(tableOpportunities);
        paintUpColumn(tableOpportunities);
    }
    paintAnnounceColumn(tableOpportunities, announcedCell);

    let opportunities = document.querySelectorAll('.number-input-possible')

    opportunities.forEach((opportunity) => {
        opportunity.addEventListener('click', function() {
            let confirmation = confirm('Вы уверены?')

            if (confirmation) {
                this.classList.add('number-input-confirmed')

                startNextTurn();
            }
        })
    })
}


function startNextTurn()
{
    document.querySelector('#rollCount').innerHTML = 3

    let selectedDices = document.querySelectorAll('.dice-selected')
    selectedDices.forEach((dice) => {
        dice.classList.remove('dice-selected')
    })

    resetTable()
    updateAggregateColumns()

    return
}

function updateAggregateColumns()
{
    let columns = ['Down', 'Free', 'Up', 'Announce'];

    columns.forEach((column) => {
        let ones = parseInt(document.querySelector(`#ones${column}`).value);
        let twos = parseInt(document.querySelector(`#twos${column}`).value);
        let threes = parseInt(document.querySelector(`#threes${column}`).value);
        let fours = parseInt(document.querySelector(`#fours${column}`).value);
        let fives = parseInt(document.querySelector(`#fives${column}`).value);
        let sixes = parseInt(document.querySelector(`#sixes${column}`).value);

        ones = isNaN(ones) ? 0 : ones;
        twos = isNaN(twos) ? 0 : twos;
        threes = isNaN(threes) ? 0 : threes;
        fours = isNaN(fours) ? 0 : fours;
        fives = isNaN(fives) ? 0 : fives;
        sixes = isNaN(sixes) ? 0 : sixes;

        let sum = ones + twos + threes + fours + fives + sixes;

        let reward = 0;

        if (sum >= 60) {
            reward = Math.floor(sum / 10) * 10 - 30;
        }

        let mult = 0;

        if (document.querySelector(`#ones${column}`).value
            && document.querySelector(`#maximum${column}`).value
            && document.querySelector(`#minimum${column}`).value) {
            mult = parseInt(document.querySelector(`#ones${column}`).value) *
                (parseInt(document.querySelector(`#maximum${column}`).value) - parseInt(document.querySelector(`#minimum${column}`).value));
        }

        let street = parseInt(document.querySelector(`#street${column}`).value);
        let full = parseInt(document.querySelector(`#full${column}`).value);
        let care = parseInt(document.querySelector(`#care${column}`).value);
        let yamb = parseInt(document.querySelector(`#yamb${column}`).value);

        street = isNaN(street) ? 0 : street;
        full = isNaN(full) ? 0 : full;
        care = isNaN(care) ? 0 : care;
        yamb = isNaN(yamb) ? 0 : yamb;

        let total = sum + reward + mult + street + full + care + yamb;

        document.querySelector(`#sum${column}`).value = sum;
        document.querySelector(`#reward${column}`).value = reward;
        document.querySelector(`#mult${column}`).value = mult;
        document.querySelector(`#total${column}`).value = total;
    });

    let totalDown = parseInt(document.querySelector('#totalDown').value)
    let totalFree = parseInt(document.querySelector('#totalFree').value)
    let totalUp = parseInt(document.querySelector('#totalUp').value)
    let totalAnnounce = parseInt(document.querySelector('#totalAnnounce').value)

    document.querySelector('#total').value = totalDown + totalFree + totalUp + totalAnnounce;
}

function paintDownColumn(tableOpportunities) 
{
    if (!document.querySelector('#onesDown').value && !document.querySelector('#onesDown').classList.contains('number-input-confirmed')) {
        document.querySelector('#onesDown').classList.add('number-input-possible')
        document.querySelector('#onesDown').value = tableOpportunities.ones
    }

    if (document.querySelector('#onesDown').classList.contains('number-input-confirmed') && !document.querySelector('#twosDown').value) {
        document.querySelector('#twosDown').classList.add('number-input-possible')
        document.querySelector('#twosDown').value = tableOpportunities.twos
    }

    if (document.querySelector('#twosDown').classList.contains('number-input-confirmed') && !document.querySelector('#threesDown').value) {
        document.querySelector('#threesDown').classList.add('number-input-possible')
        document.querySelector('#threesDown').value = tableOpportunities.threes
    }

    if (document.querySelector('#threesDown').classList.contains('number-input-confirmed') && !document.querySelector('#foursDown').value) {
        document.querySelector('#foursDown').classList.add('number-input-possible')
        document.querySelector('#foursDown').value = tableOpportunities.fours
    }

    if (document.querySelector('#foursDown').classList.contains('number-input-confirmed') && !document.querySelector('#fivesDown').value) {
        document.querySelector('#fivesDown').classList.add('number-input-possible')
        document.querySelector('#fivesDown').value = tableOpportunities.fives
    }

    if (document.querySelector('#fivesDown').classList.contains('number-input-confirmed') && !document.querySelector('#sixesDown').value) {
        document.querySelector('#sixesDown').classList.add('number-input-possible')
        document.querySelector('#sixesDown').value = tableOpportunities.sixes
    }

    if (document.querySelector('#sixesDown').classList.contains('number-input-confirmed') && !document.querySelector('#maximumDown').value) {
        document.querySelector('#maximumDown').classList.add('number-input-possible')
        document.querySelector('#maximumDown').value = tableOpportunities.maximum
    }

    if (document.querySelector('#maximumDown').classList.contains('number-input-confirmed') && !document.querySelector('#minimumDown').value) {
        document.querySelector('#minimumDown').classList.add('number-input-possible')
        document.querySelector('#minimumDown').value = tableOpportunities.minimum
    }

    if (document.querySelector('#minimumDown').classList.contains('number-input-confirmed') && !document.querySelector('#streetDown').value) {
        document.querySelector('#streetDown').classList.add('number-input-possible')
        document.querySelector('#streetDown').value = tableOpportunities.street
    }

    if (document.querySelector('#streetDown').classList.contains('number-input-confirmed') && !document.querySelector('#fullDown').value) {
        document.querySelector('#fullDown').classList.add('number-input-possible')
        document.querySelector('#fullDown').value = tableOpportunities.full
    }

    if (document.querySelector('#fullDown').classList.contains('number-input-confirmed') && !document.querySelector('#careDown').value) {
        document.querySelector('#careDown').classList.add('number-input-possible')
        document.querySelector('#careDown').value = tableOpportunities.care
    }

    if (document.querySelector('#careDown').classList.contains('number-input-confirmed') && !document.querySelector('#yambDown').value) {
        document.querySelector('#yambDown').classList.add('number-input-possible')
        document.querySelector('#yambDown').value = tableOpportunities.yamb
    }
}

function paintFreeColumn(tableOpportunities) 
{
    if (!document.querySelector('#onesFree').value) {
        document.querySelector('#onesFree').classList.add('number-input-possible')
        document.querySelector('#onesFree').value = tableOpportunities.ones
    }

    if (!document.querySelector('#twosFree').value) {
        document.querySelector('#twosFree').classList.add('number-input-possible')
        document.querySelector('#twosFree').value = tableOpportunities.twos
    }

    if (!document.querySelector('#threesFree').value) {
        document.querySelector('#threesFree').classList.add('number-input-possible')
        document.querySelector('#threesFree').value = tableOpportunities.threes
    }

    if (!document.querySelector('#foursFree').value) {
        document.querySelector('#foursFree').classList.add('number-input-possible')
        document.querySelector('#foursFree').value = tableOpportunities.fours
    }

    if (!document.querySelector('#fivesFree').value) {
        document.querySelector('#fivesFree').classList.add('number-input-possible')
        document.querySelector('#fivesFree').value = tableOpportunities.fives
    }

    if (!document.querySelector('#sixesFree').value) {
        document.querySelector('#sixesFree').classList.add('number-input-possible')
        document.querySelector('#sixesFree').value = tableOpportunities.sixes
    }

    if (!document.querySelector('#maximumFree').value) {
        document.querySelector('#maximumFree').classList.add('number-input-possible')
        document.querySelector('#maximumFree').value = tableOpportunities.maximum
    }

    if (!document.querySelector('#minimumFree').value) {
        document.querySelector('#minimumFree').classList.add('number-input-possible')
        document.querySelector('#minimumFree').value = tableOpportunities.minimum
    }

    if (!document.querySelector('#streetFree').value) {
        document.querySelector('#streetFree').classList.add('number-input-possible')
        document.querySelector('#streetFree').value = tableOpportunities.street
    }

    if (!document.querySelector('#fullFree').value) {
        document.querySelector('#fullFree').classList.add('number-input-possible')
        document.querySelector('#fullFree').value = tableOpportunities.full
    }

    if (!document.querySelector('#careFree').value) {
        document.querySelector('#careFree').classList.add('number-input-possible')
        document.querySelector('#careFree').value = tableOpportunities.care
    }

    if (!document.querySelector('#yambFree').value) {
        document.querySelector('#yambFree').classList.add('number-input-possible')
        document.querySelector('#yambFree').value = tableOpportunities.yamb
    }
}

function paintUpColumn(tableOpportunities) 
{
    if (!document.querySelector('#yambUp').classList.contains('number-input-confirmed') && !document.querySelector('#yambUp').value) {
        document.querySelector('#yambUp').classList.add('number-input-possible')
        document.querySelector('#yambUp').value = tableOpportunities.yamb
    }

    if (document.querySelector('#yambUp').classList.contains('number-input-confirmed') && !document.querySelector('#careUp').value) {
        document.querySelector('#careUp').classList.add('number-input-possible')
        document.querySelector('#careUp').value = tableOpportunities.care
    }

    if (document.querySelector('#careUp').classList.contains('number-input-confirmed') && !document.querySelector('#fullUp').value) {
        document.querySelector('#fullUp').classList.add('number-input-possible')
        document.querySelector('#fullUp').value = tableOpportunities.full
    }

    if (document.querySelector('#fullUp').classList.contains('number-input-confirmed') && !document.querySelector('#streetUp').value) {
        document.querySelector('#streetUp').classList.add('number-input-possible')
        document.querySelector('#streetUp').value = tableOpportunities.street
    }

    if (document.querySelector('#streetUp').classList.contains('number-input-confirmed') && !document.querySelector('#minimumUp').value) {
        document.querySelector('#minimumUp').classList.add('number-input-possible')
        document.querySelector('#minimumUp').value = tableOpportunities.minimum
    }

    if (document.querySelector('#minimumUp').classList.contains('number-input-confirmed') && !document.querySelector('#maximumUp').value) {
        document.querySelector('#maximumUp').classList.add('number-input-possible')
        document.querySelector('#maximumUp').value = tableOpportunities.maximum
    }

    if (document.querySelector('#maximumUp').classList.contains('number-input-confirmed') && !document.querySelector('#sixesUp').value) {
        document.querySelector('#sixesUp').classList.add('number-input-possible')
        document.querySelector('#sixesUp').value = tableOpportunities.sixes
    }

    if (document.querySelector('#sixesUp').classList.contains('number-input-confirmed') && !document.querySelector('#fivesUp').value) {
        document.querySelector('#fivesUp').classList.add('number-input-possible')
        document.querySelector('#fivesUp').value = tableOpportunities.fives
    }

    if (document.querySelector('#fivesUp').classList.contains('number-input-confirmed') && !document.querySelector('#foursUp').value) {
        document.querySelector('#foursUp').classList.add('number-input-possible')
        document.querySelector('#foursUp').value = tableOpportunities.fours
    }

    if (document.querySelector('#foursUp').classList.contains('number-input-confirmed') && !document.querySelector('#threesUp').value) {
        document.querySelector('#threesUp').classList.add('number-input-possible')
        document.querySelector('#threesUp').value = tableOpportunities.threes
    }

    if (document.querySelector('#threesUp').classList.contains('number-input-confirmed') && !document.querySelector('#twosUp').value) {
        document.querySelector('#twosUp').classList.add('number-input-possible')
        document.querySelector('#twosUp').value = tableOpportunities.twos
    }

    if (document.querySelector('#twosUp').classList.contains('number-input-confirmed') && !document.querySelector('#onesUp').value) {
        document.querySelector('#onesUp').classList.add('number-input-possible')
        document.querySelector('#onesUp').value = tableOpportunities.ones
    }
}

function paintAnnounceColumn(tableOpportunities, announcedCell)
{
    let rollCount = getRollCount()

    if (announcedCell) {
        let announcedValue = getValueFromOpportunities(tableOpportunities, announcedCell);

        document.querySelector(`#${announcedCell}`).classList.add('number-input-possible')
        document.querySelector(`#${announcedCell}`).value = announcedValue

        if (rollCount === 0) {
            alert('Наявленное значение записано');

            document.querySelector(`#${announcedCell}`).classList.add('number-input-confirmed')
            document.querySelector(`#${announcedCell}`).classList.remove('number-input-possible')
            document.querySelector(`#${announcedCell}`).classList.remove('number-input-announcing')

            startNextTurn();
        }

        return;
    }

    if (rollCount != 2) {
        return
    }

    if (!document.querySelector('#onesAnnounce').value) {
        document.querySelector('#onesAnnounce').classList.add('number-input-possible')
        document.querySelector('#onesAnnounce').value = tableOpportunities.ones
    }

    if (!document.querySelector('#twosAnnounce').value) {
        document.querySelector('#twosAnnounce').classList.add('number-input-possible')
        document.querySelector('#twosAnnounce').value = tableOpportunities.twos
    }

    if (!document.querySelector('#threesAnnounce').value) {
        document.querySelector('#threesAnnounce').classList.add('number-input-possible')
        document.querySelector('#threesAnnounce').value = tableOpportunities.threes
    }

    if (!document.querySelector('#foursAnnounce').value) {
        document.querySelector('#foursAnnounce').classList.add('number-input-possible')
        document.querySelector('#foursAnnounce').value = tableOpportunities.fours
    }

    if (!document.querySelector('#fivesAnnounce').value) {
        document.querySelector('#fivesAnnounce').classList.add('number-input-possible')
        document.querySelector('#fivesAnnounce').value = tableOpportunities.fives
    }

    if (!document.querySelector('#sixesAnnounce').value) {
        document.querySelector('#sixesAnnounce').classList.add('number-input-possible')
        document.querySelector('#sixesAnnounce').value = tableOpportunities.sixes
    }

    if (!document.querySelector('#maximumAnnounce').value) {
        document.querySelector('#maximumAnnounce').classList.add('number-input-possible')
        document.querySelector('#maximumAnnounce').value = tableOpportunities.maximum
    }

    if (!document.querySelector('#minimumAnnounce').value) {
        document.querySelector('#minimumAnnounce').classList.add('number-input-possible')
        document.querySelector('#minimumAnnounce').value = tableOpportunities.minimum
    }

    if (!document.querySelector('#streetAnnounce').value) {
        document.querySelector('#streetAnnounce').classList.add('number-input-possible')
        document.querySelector('#streetAnnounce').value = tableOpportunities.street
    }

    if (!document.querySelector('#fullAnnounce').value) {
        document.querySelector('#fullAnnounce').classList.add('number-input-possible')
        document.querySelector('#fullAnnounce').value = tableOpportunities.full
    }

    if (!document.querySelector('#careAnnounce').value) {
        document.querySelector('#careAnnounce').classList.add('number-input-possible')
        document.querySelector('#careAnnounce').value = tableOpportunities.care
    }

    if (!document.querySelector('#yambAnnounce').value) {
        document.querySelector('#yambAnnounce').classList.add('number-input-possible')
        document.querySelector('#yambAnnounce').value = tableOpportunities.yamb
    }
}

function getValueFromOpportunities(tableOpportunities, cell)
{
    switch (cell) {
        case 'onesAnnounce':
        case 'onesFree':
        case 'onesUp':
        case 'onesDown':
            return tableOpportunities.ones
        case 'twosAnnounce':
        case 'twosFree':
        case 'twosUp':
        case 'twosDown':
            return tableOpportunities.twos
        case 'threesAnnounce':
        case 'threesFree':
        case 'threesUp':
        case 'threesDown':
            return tableOpportunities.threes
        case 'foursAnnounce':
        case 'foursFree':
        case 'foursUp':
        case 'foursDown':
            return tableOpportunities.fours
        case 'fivesAnnounce':
        case 'fivesFree':
        case 'fivesUp':
        case 'fivesDown':
            return tableOpportunities.fives
        case 'sixesAnnounce':
        case 'sixesFree':
        case 'sixesUp':
        case 'sixesDown':
            return tableOpportunities.sixes
        case 'maximumAnnounce':
        case 'maximumFree':
        case 'maximumUp':
        case 'maximumDown':
            return tableOpportunities.maximum
        case 'minimumAnnounce':
        case 'minimumFree':
        case 'minimumUp':
        case 'minimumDown':
            return tableOpportunities.minimum
        case 'streetAnnounce':
        case 'streetFree':
        case 'streetUp':
        case 'streetDown':
            return tableOpportunities.street
        case 'fullAnnounce':
        case 'fullFree':
        case 'fullUp':
        case 'fullDown':
            return tableOpportunities.full
        case 'careAnnounce':
        case 'careFree':
        case 'careUp':
        case 'careDown':
            return tableOpportunities.care
        case 'yambAnnounce':
        case 'yambFree':
        case 'yambUp':
        case 'yambDown':
            return tableOpportunities.yamb
    }
}

function paintAnnounceColumnForPicking() 
{
    document.querySelector('#onesAnnounce').classList.add('number-input-possible')
    document.querySelector('#twosAnnounce').classList.add('number-input-possible')
    document.querySelector('#threesAnnounce').classList.add('number-input-possible')
    document.querySelector('#foursAnnounce').classList.add('number-input-possible')
    document.querySelector('#fivesAnnounce').classList.add('number-input-possible')
    document.querySelector('#sixesAnnounce').classList.add('number-input-possible')
    document.querySelector('#maximumAnnounce').classList.add('number-input-possible')
    document.querySelector('#minimumAnnounce').classList.add('number-input-possible')
    document.querySelector('#streetAnnounce').classList.add('number-input-possible')
    document.querySelector('#fullAnnounce').classList.add('number-input-possible')
    document.querySelector('#careAnnounce').classList.add('number-input-possible')
    document.querySelector('#yambAnnounce').classList.add('number-input-possible')
}
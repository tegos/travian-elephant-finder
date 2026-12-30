const { test } = require('node:test');
const assert = require('node:assert/strict');
const travian = require('#src/services/travian.js');

test('parses village coordinates from map.sql rows', () => {
  const sql = [
    "INSERT INTO `x_world` VALUES (144524,-37,-160,3,48513,'FastShield Köyü',13663,'FastShield',0,'',9,NULL,TRUE,NULL,NULL,NULL);",
    "INSERT INTO `x_world` VALUES (812,-191,198,1,48978,'Base 1',3304,'daartz',246,'OOXX',89,NULL,FALSE,NULL,NULL,NULL);",
    "INSERT INTO `x_world` VALUES (999001,50,50,5,50001,'Natars village',0,'Natars',0,'',65542,NULL,FALSE,NULL,NULL,NULL);",
  ].join('\n');

  const coordinates = travian.parseVillageCoordinates(sql);

  assert.equal(coordinates.size, 3);
  assert.ok(coordinates.has('-37,-160'));
  assert.ok(coordinates.has('-191,198'));
  assert.ok(coordinates.has('50,50'));
});

test('parses own village coordinates, normalizing the Unicode minus', () => {
  const html = `
    <div id="villageName"></div>
    <span class="coordinatesWrapper">
      <span class="coordinateX">(&#8722;24</span>
      <span class="coordinateY">&#8722;162)</span>
    </span>`;

  assert.deepEqual(travian.parseOwnCoordinates(html), { x: -24, y: -162 });
});

test('parses positive own coordinates and returns null when absent', () => {
  const html = '<span class="coordinateX">(7</span><span class="coordinateY">3)</span>';
  assert.deepEqual(travian.parseOwnCoordinates(html), { x: 7, y: 3 });

  assert.equal(travian.parseOwnCoordinates('<div>no coords here</div>'), null);
});

test('handles positive and negative coordinates and empty input', () => {
  const sql =
    "INSERT INTO `x_world` VALUES (1,7,-3,2,100,'x',1,'p',0,'',5,NULL,TRUE,NULL,NULL,NULL);";

  const coordinates = travian.parseVillageCoordinates(sql);
  assert.ok(coordinates.has('7,-3'));

  assert.equal(travian.parseVillageCoordinates('').size, 0);
  assert.equal(travian.parseVillageCoordinates('nonsense line').size, 0);
});

test('reads the tile class that marks an oasis, undefined when the tile has none', () => {
  const html = '<div id="tileDetails" class="oasis oasis-3"><h1>Occupied oasis</h1></div>';

  assert.equal(travian.parseTileClass(html), 'oasis oasis-3');
  assert.equal(travian.parseTileClass('<div>no tile here</div>'), undefined);
});

test('parses the guard list of an oasis, skipping rows without an animal', () => {
  const html = `
    <div id="tileDetails" class="oasis oasis-1">
      <table id="troop_info"><tbody>
        <tr><td><img class="unit u31" src="x.gif"></td><td class="val big">12</td><td class="desc"> Rats </td></tr>
        <tr><td><img class="unit u40" src="x.gif"></td><td class="val">3</td><td class="desc">Elephants</td></tr>
        <tr><td colspan="3">none</td></tr>
      </tbody></table>
      <table id="troop_info"><tbody>
        <tr><td><img class="unit u33"></td><td class="val">99</td><td class="desc">Snakes</td></tr>
      </tbody></table>
    </div>`;

  assert.deepEqual(travian.parseTroops(html), [
    { u: 'u31', n: 12, name: 'Rats' },
    { u: 'u40', n: 3, name: 'Elephants' },
  ]);
  assert.deepEqual(travian.parseTroops('<div id="tileDetails" class="landscape"></div>'), []);
});

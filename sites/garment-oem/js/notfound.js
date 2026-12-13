import { mountChrome, $, measureIn } from './ui.js';
import { garmentSvg } from './drawing.js';

mountChrome('');
$('#nf-fig').innerHTML = garmentSvg('tee', { colour: '#F5F6F2', dims: { chest: 52, length: 404 }, id: 'nf' });
measureIn($('#nf-fig'), 0.2);

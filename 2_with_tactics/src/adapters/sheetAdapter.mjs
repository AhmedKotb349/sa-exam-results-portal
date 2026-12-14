// sheetAdapter.mjs: the only door to the spreadsheet source. Swap the fake for a real file read here.
import { goodCsv, badCsv } from './fakeSheet.mjs';
export async function readRows(source = 'good') { return source === 'bad' ? badCsv() : goodCsv(); }

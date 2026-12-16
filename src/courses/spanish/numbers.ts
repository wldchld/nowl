import { lesson as L } from '../author'
import type { Lesson } from '../../types'

/** Big numbers, inserted after the lesson with the given id. */
export const numbersAfter: Record<string, Lesson[]> = {
  dinero: [
    L('centenas', 'Hundreds', '**cien** is exactly 100; with anything added it becomes **ciento**: ciento diez. Hundreds are one word and change with the noun: **doscientos** pesos, **doscientas** personas. Odd ones: **quinientos** (500), **setecientos** (700), **novecientos** (900).', [
      ['ciento diez', 'one hundred ten'],
      ['doscientos', 'two hundred'],
      ['trescientos cincuenta', 'three hundred fifty'],
      ['cuatrocientos veinte', 'four hundred twenty'],
      ['quinientos', 'five hundred'],
      ['setecientos', 'seven hundred'],
      ['novecientos noventa y nueve', 'nine hundred ninety-nine'],
      ['doscientas personas', 'two hundred people'],
      ['trescientas sillas', 'three hundred chairs'],
    ]),
    L('miles', 'Thousands and millions', 'One thousand is just **mil** (never "un mil"). Thousands do not change: **dos mil**, **tres mil quinientos**. **Millón** is a noun, so it takes **de**: **un millón de personas**, and it has a plural: **dos millones**.', [
      ['mil', 'one thousand'],
      ['dos mil', 'two thousand'],
      ['mil doscientos cincuenta', 'one thousand two hundred fifty'],
      ['tres mil quinientos', 'three thousand five hundred'],
      ['diez mil', 'ten thousand'],
      ['veinte mil pesos', 'twenty thousand pesos'],
      ['cien mil', 'one hundred thousand'],
      ['un millón', 'one million'],
      ['dos millones de personas', 'two million people'],
    ]),
  ],
  'dinero-compras': [
    L('precios-grandes', 'Big prices and years', 'In Mexico and much of Latin America, prices run into thousands, so these numbers are everyday words. Years are said as plain numbers: **dos mil veintiséis**, **mil novecientos noventa**.', [
      ['cuesta mil quinientos pesos', 'it costs one thousand five hundred pesos'],
      ['el taxi cuesta ochocientos pesos', 'the taxi costs eight hundred pesos'],
      ['la cena fue de tres mil pesos', 'the dinner came to three thousand pesos'],
      ['sale a mil pesos por persona', 'it works out at a thousand pesos per person'],
      ['mi renta es de doce mil pesos al mes', 'my rent is twelve thousand pesos a month'],
      ['un euro son unos veinte pesos', 'one euro is about twenty pesos'],
      ['cinco mil pesos es mucho dinero', 'five thousand pesos is a lot of money'],
      ['nací en mil novecientos noventa', 'I was born in nineteen ninety'],
      ['estamos en dos mil veintiséis', 'it is the year two thousand twenty-six'],
    ]),
  ],
}

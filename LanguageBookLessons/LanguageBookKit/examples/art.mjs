// Run from the kit root. The output is input to tools/art.mjs, never to eval().
import {badge} from './paper.mjs';
const design = {
  pages: [
    ['咖啡馆门面','条纹遮阳伞咖啡桌','手冲咖啡壶','外带咖啡杯'],
    ['咖啡吧台','意式咖啡机台','外带咖啡杯','手冲咖啡架'],
    ['咖啡馆门面','咖啡吧台','外带咖啡杯','店员姓名贴'],
    ['咖啡吧台','书店书墙','手冲咖啡壶','外带咖啡杯']
  ],
  generated: { 店员姓名贴: badge('LEE') }
};
console.log(JSON.stringify(design,null,2));

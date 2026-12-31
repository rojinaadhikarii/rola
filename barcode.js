// Scan horizontal rows for a UPC-A or EAN-13 symbol. Each digit has four runs.
const widths = ["3211","2221","2122","1411","1132","1231","1114","1312","1213","3112"];
const parity = ["LLLLLL","LLGLGG","LLGGLG","LLGGGL","LGLLGG","LGGLLG","LGGGLL","LGLGLG","LGLGGL","LGGLGL"];

export function decodeRow(row) {
  const runs = [0];
  let black = false;
  for (const pixel of row) {
    if (pixel !== black) { runs.push(0); black = pixel; }
    runs[runs.length - 1]++;
  }
  for (let start = 1; start + 59 < runs.length; start += 2) {
    const unit = runs.slice(start,start+59).reduce((a,b) => a+b,0) / 95;
    if (unit < 1 || runs[start-1] < unit*3 || runs[start+59] < unit*3) continue;
    if ([0,1,2,27,28,29,30,31,56,57,58].some(i => Math.abs(runs[start+i]/unit-1) > .7)) continue;
    let code = "", pattern = "";
    for (let i=0; i<12; i++) {
      const offset = start + 3 + i*4 + (i>=6 ? 5 : 0);
      const digit = runs.slice(offset,offset+4);
      const scale = digit.reduce((a,b) => a+b,0) / 7;
      const parts = digit.map(n => Math.round(n/scale));
      let number = widths.indexOf(parts.join(""));
      if (i<6) {
        pattern += number < 0 ? "G" : "L";
        if (number < 0) number = widths.indexOf(parts.reverse().join(""));
      }
      if (number < 0) break;
      code += number;
    }
    const prefix = parity.indexOf(pattern);
    if (code.length === 12 && prefix >= 0) {
      const value = prefix + code;
      if ([...value].reduce((sum,d,i) => sum + Number(d)*(i%2 ? 3 : 1),0) % 10 === 0) return value;
    }
  }
  return "";
}

let canvas;
export function readBarcode(video) {
  canvas ||= document.createElement("canvas");
  canvas.width = Math.min(1280, video.videoWidth);
  canvas.height = 5;
  const ctx = canvas.getContext("2d",{willReadFrequently:true});
  for (let i=0; i<5; i++) {
    ctx.drawImage(video,0,video.videoHeight*(.4+i*.05),video.videoWidth,1,0,i,canvas.width,1);
    const pixels = ctx.getImageData(0,i,canvas.width,1).data;
    const row = Array.from({length:canvas.width},(_,x) => pixels[x*4+1]);
    const threshold = (Math.min(...row)+Math.max(...row))/2;
    const bits = row.map(x => x<threshold);
    const result = decodeRow(bits) || decodeRow(bits.reverse());
    if (result) return result;
  }
  return "";
}

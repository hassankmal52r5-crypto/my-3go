/* figs_felt_ct.js - the felt figure pack for the CT lectures.
   One key per redrawn figure: the app fills <img data-f="..."> from FIGDATA, and the value is the
   figure's final path in the tree - not a data URI. Labels are not baked into the picture; each
   figure's labels, size and anchors are in felt/ct-0N/figures.json, keyed by the same id.
   Read on demand: lec/manifest.js lists this file in packs[] and figload.js fetches it when the
   lecture opens, so it costs nothing until then. */
(window.FIGDATA=window.FIGDATA||{});
(window.__FELT=window.__FELT||{});

/* ct-04 - 13 figures, 116 labels in felt/ct-04/figures.json */
FIGDATA["ct04-01"]="felt/ct-04/ct04-01@2x.png";
__FELT["ct04-01"]={lec:"ct-04",w:2400,h:1800,vb:[1200,900],n:10,labels:"felt/ct-04/figures.json"};
FIGDATA["ct04-02"]="felt/ct-04/ct04-02@2x.png";
__FELT["ct04-02"]={lec:"ct-04",w:2400,h:1800,vb:[1200,900],n:5,labels:"felt/ct-04/figures.json"};
FIGDATA["ct04-03"]="felt/ct-04/ct04-03@2x.png";
__FELT["ct04-03"]={lec:"ct-04",w:2400,h:1800,vb:[1200,900],n:11,labels:"felt/ct-04/figures.json"};
FIGDATA["ct04-04"]="felt/ct-04/ct04-04@2x.png";
__FELT["ct04-04"]={lec:"ct-04",w:2400,h:2040,vb:[1200,1020],n:25,labels:"felt/ct-04/figures.json"};
FIGDATA["ct04-05"]="felt/ct-04/ct04-05@2x.png";
__FELT["ct04-05"]={lec:"ct-04",w:2400,h:1800,vb:[1200,900],n:8,labels:"felt/ct-04/figures.json"};
FIGDATA["ct04-06"]="felt/ct-04/ct04-06@2x.png";
__FELT["ct04-06"]={lec:"ct-04",w:2400,h:1920,vb:[1200,960],n:12,labels:"felt/ct-04/figures.json"};
FIGDATA["ct04-07"]="felt/ct-04/ct04-07@2x.png";
__FELT["ct04-07"]={lec:"ct-04",w:2400,h:1800,vb:[1200,900],n:9,labels:"felt/ct-04/figures.json"};
FIGDATA["ct04-08"]="felt/ct-04/ct04-08@2x.png";
__FELT["ct04-08"]={lec:"ct-04",w:2400,h:1800,vb:[1200,900],n:4,labels:"felt/ct-04/figures.json"};
FIGDATA["ct04-09"]="felt/ct-04/ct04-09@2x.png";
__FELT["ct04-09"]={lec:"ct-04",w:2400,h:1800,vb:[1200,900],n:4,labels:"felt/ct-04/figures.json"};
FIGDATA["ct04-10"]="felt/ct-04/ct04-10@2x.png";
__FELT["ct04-10"]={lec:"ct-04",w:2400,h:1800,vb:[1200,900],n:15,labels:"felt/ct-04/figures.json"};
FIGDATA["ct04-11"]="felt/ct-04/ct04-11@2x.png";
__FELT["ct04-11"]={lec:"ct-04",w:2400,h:1800,vb:[1200,900],n:3,labels:"felt/ct-04/figures.json"};
FIGDATA["ct04-12"]="felt/ct-04/ct04-12@2x.png";
__FELT["ct04-12"]={lec:"ct-04",w:2400,h:1800,vb:[1200,900],n:6,labels:"felt/ct-04/figures.json"};
FIGDATA["ct04-13"]="felt/ct-04/ct04-13@2x.png";
__FELT["ct04-13"]={lec:"ct-04",w:2400,h:1800,vb:[1200,900],n:4,labels:"felt/ct-04/figures.json"};

/* ct-05 - 10 figures, 77 labels in felt/ct-05/figures.json */
FIGDATA["ct05-01"]="felt/ct-05/ct05-01@2x.png";
__FELT["ct05-01"]={lec:"ct-05",w:680,h:220,vb:[340,110],n:6,labels:"felt/ct-05/figures.json"};
FIGDATA["ct05-02"]="felt/ct-05/ct05-02@2x.png";
__FELT["ct05-02"]={lec:"ct-05",w:680,h:156,vb:[340,78],n:2,labels:"felt/ct-05/figures.json"};
FIGDATA["ct05-03"]="felt/ct-05/ct05-03@2x.png";
__FELT["ct05-03"]={lec:"ct-05",w:680,h:416,vb:[340,208],n:16,labels:"felt/ct-05/figures.json"};
FIGDATA["ct05-04"]="felt/ct-05/ct05-04@2x.png";
__FELT["ct05-04"]={lec:"ct-05",w:680,h:320,vb:[340,160],n:2,labels:"felt/ct-05/figures.json"};
FIGDATA["ct05-05"]="felt/ct-05/ct05-05@2x.png";
__FELT["ct05-05"]={lec:"ct-05",w:680,h:192,vb:[340,96],n:5,labels:"felt/ct-05/figures.json"};
FIGDATA["ct05-06"]="felt/ct-05/ct05-06@2x.png";
__FELT["ct05-06"]={lec:"ct-05",w:680,h:184,vb:[340,92],n:2,labels:"felt/ct-05/figures.json"};
FIGDATA["ct05-07"]="felt/ct-05/ct05-07@2x.png";
__FELT["ct05-07"]={lec:"ct-05",w:680,h:336,vb:[340,168],n:17,labels:"felt/ct-05/figures.json"};
FIGDATA["ct05-08"]="felt/ct-05/ct05-08@2x.png";
__FELT["ct05-08"]={lec:"ct-05",w:680,h:328,vb:[340,164],n:6,labels:"felt/ct-05/figures.json"};
FIGDATA["ct05-09"]="felt/ct-05/ct05-09@2x.png";
__FELT["ct05-09"]={lec:"ct-05",w:680,h:380,vb:[340,190],n:19,labels:"felt/ct-05/figures.json"};
FIGDATA["ct05-10"]="felt/ct-05/ct05-10@2x.png";
__FELT["ct05-10"]={lec:"ct-05",w:680,h:216,vb:[340,108],n:2,labels:"felt/ct-05/figures.json"};

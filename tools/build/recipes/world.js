// GÓI "world": mọi mô hình tự nhiên và di tích nhỏ. node tools/build/run.mjs bake world --sheet <thư mục tạm>
import trees from './world/trees.js';
import plants from './world/plants.js';
import stones from './world/stones.js';
export default [...trees, ...plants, ...stones];


export type SolverParams = {
  fType: '0' | 'sin' | 'linear' | 'quadratic' | 'exp' | 'custom';
  customF?: string;
  gridSize: number;
  Lx: number;
  Ly: number;
};

export type SolutionResult = {
  x: number[];
  y: number[];
  zNumerical: number[][];
  zExact: number[][];
  xRef: number[];
  yRef: number[];
  zExactRef: number[][];
  error: number;
  fValues: number[][]; // Added for visualization of source term
};

export const solvePoisson = ({ fType, customF, gridSize, Lx, Ly }: SolverParams): SolutionResult => {
  const N = gridSize;
  const hx = Lx / N;
  const hy = Ly / N;
  const hx2 = hx * hx;
  const hy2 = hy * hy;
  const PI = Math.PI;
  
  const x = Array.from({ length: N + 1 }, (_, i) => i * hx);
  const y = Array.from({ length: N + 1 }, (_, i) => i * hy);

  // Helper to evaluate function safely
  let evalF = (_xi: number, _yj: number) => 0;
  if (fType === '0') evalF = () => 0;
  else if (fType === 'sin') {
    const kappa = PI * PI * (1/(Lx*Lx) + 1/(Ly*Ly));
    evalF = (xi, yj) => kappa * Math.sin(PI * xi / Lx) * Math.sin(PI * yj / Ly);
  }
  else if (fType === 'linear') evalF = (xi, yj) => xi + yj;
  else if (fType === 'quadratic') evalF = (xi, yj) => xi * xi + yj * yj;
  else if (fType === 'exp') evalF = (xi, yj) => Math.exp(-(xi * xi + yj * yj));
  else if (fType === 'custom' && customF) {
    try {
      // Use standard math functions directly in the scope
      const f = new Function('x', 'y', `
        const { sin, cos, tan, exp, log, pow, sqrt, abs, PI, E } = Math;
        try {
          return ${customF};
        } catch(e) {
          return 0;
        }
      `);
      evalF = (xi, yj) => {
        const val = f(xi, yj);
        return isNaN(val) ? 0 : val;
      };
    } catch (e) {
      evalF = () => 0;
    }
  }
  
  // Numerical Source Grid
  const f = Array.from({ length: N + 1 }, (_, i) => {
    const row = new Float64Array(N + 1);
    const xi = i * hx;
    for (let j = 0; j <= N; j++) {
      row[j] = evalF(xi, j * hy);
    }
    return row;
  });

  // SOR Method for Numerical Solution
  let u = Array.from({ length: N + 1 }, () => new Float64Array(N + 1).fill(0));
  // Omega approximation for rectangle
  const rho = (Math.cos(PI / N) * hy2 + Math.cos(PI / N) * hx2) / (hx2 + hy2);
  const omega = 2 / (1 + Math.sqrt(1 - rho * rho));
  
  const maxIter = 5000;
  const tol = 1e-8;

  const denom = 2 * (1/hx2 + 1/hy2);

  for (let k = 0; k < maxIter; k++) {
    let maxDiff = 0;
    for (let i = 1; i < N; i++) {
          const row = u[i];
          const rowPrev = u[i-1];
          const rowNext = u[i+1];
          const rowF = f[i];
      for (let j = 1; j < N; j++) {
        const oldVal = row[j];
        // Standard FDM: (u_i+1,j - 2u_i,j + u_i-1,j)/hx^2 + (u_i,j+1 - 2u_i,j + u_i,j-1)/hy^2 = -f_i,j
        // Rearranging for u_i,j:
        // u_i,j * (2/hx^2 + 2/hy^2) = (u_i+1,j + u_i-1,j)/hx^2 + (u_i,j+1 + u_i,j-1)/hy^2 + f_i,j
        const sumNeighbors = (rowNext[j] + rowPrev[j]) / hx2 + (row[j+1] + row[j-1]) / hy2;
        const target = (sumNeighbors + rowF[j]) / denom;
        const newVal = (1 - omega) * oldVal + omega * target;
        
        row[j] = newVal;
        const diff = Math.abs(newVal - oldVal);
        if (diff > maxDiff) maxDiff = diff;
      }
    }
    if (maxDiff < tol) break;
  }

  // Fourier coefficients for Exact Solution
  const terms = 40;
  const coeffs = new Float64Array(terms * terms);

  if (fType !== '0' && fType !== 'sin') {
    // For custom or non-trivial functions, we use 2D numerical integration
    // to find the Fourier coefficients: f_nm = (4/LxLy) * integral_0^Lx integral_0^Ly f(x,y) sin(n*pi*x/Lx) sin(m*pi*y/Ly) dx dy
    const intN = 64; // Integration grid size
    const dx = Lx / intN;
    const dy = Ly / intN;
    const norm = 4 / (Lx * Ly);

    // Pre-calculate f(x,y) on the integration grid to speed up
    const fGrid = Array.from({ length: intN + 1 }, (_, i) => {
      const row = new Float64Array(intN + 1);
      const xi = i * dx;
      for (let j = 0; j <= intN; j++) row[j] = evalF(xi, j * dy);
      return row;
    });

    for (let n = 1; n <= terms; n++) {
      const kn = (n * PI) / Lx;
      for (let m = 1; m <= terms; m++) {
        const km = (m * PI) / Ly;
        let integral = 0;
        
        // Simpler 2D Riemann sum for robustness
        for (let i = 0; i < intN; i++) {
          const xi = (i + 0.5) * dx;
          const sN = Math.sin(kn * xi);
          const fRow = fGrid[i]; // Approximation: use nearest point or average
          for (let j = 0; j < intN; j++) {
            const yj = (j + 0.5) * dy;
            const val = fGrid[Math.floor(xi/dx)][Math.floor(yj/dy)];
            integral += val * sN * Math.sin(km * yj);
          }
        }
        
        const f_nm = norm * integral * dx * dy;
        const lambda_nm = Math.pow(n * PI / Lx, 2) + Math.pow(m * PI / Ly, 2);
        coeffs[(n - 1) * terms + (m - 1)] = f_nm / lambda_nm;
      }
    }
  }

  const getExactVal = (xi: number, yj: number) => {
    if (fType === '0') return 0;
    if (fType === 'sin') return Math.sin(PI * xi / Lx) * Math.sin(PI * yj / Ly);
    
    let sum = 0;
    for (let n = 1; n <= terms; n++) {
      const sN = Math.sin(n * PI * xi / Lx);
      for (let m = 1; m <= terms; m++) {
        const c = coeffs[(n - 1) * terms + (m - 1)];
        if (c === 0) continue;
        sum += c * sN * Math.sin(m * PI * yj / Ly);
      }
    }
    return sum;
  };

  // Exact Solutions
  const zExact = Array.from({ length: N + 1 }, (_, i) => {
    const row = new Float64Array(N + 1);
    const xi = i * hx;
    for (let j = 0; j <= N; j++) {
      row[j] = getExactVal(xi, j * hy);
    }
    return row;
  });

  const refN = 64;
  const hreX = Lx / refN;
  const hreY = Ly / refN;
  const xRef = Array.from({ length: refN + 1 }, (_, i) => i * hreX);
  const yRef = Array.from({ length: refN + 1 }, (_, i) => i * hreY);
  const zExactRef = Array.from({ length: refN + 1 }, (_, i) => {
    const row = new Float64Array(refN + 1);
    const xi = i * hreX;
    for (let j = 0; j <= refN; j++) {
      row[j] = getExactVal(xi, j * hreY);
    }
    return row;
  });

  const zNumerical = u.map(row => Array.from(row));
  const zExactNative = zExact.map(row => Array.from(row));
  const zExactRefNative = zExactRef.map(row => Array.from(row));
  const fValuesNative = f.map(row => Array.from(row));

  // RMS Error
  let sumSqErr = 0;
  for (let i = 0; i <= N; i++) {
    for (let j = 0; j <= N; j++) {
      const err = zNumerical[i][j] - zExactNative[i][j];
      sumSqErr += err * err;
    }
  }
  const error = Math.sqrt(sumSqErr / ((N + 1) * (N + 1)));

  return {
    x,
    y,
    zNumerical,
    zExact: zExactNative,
    xRef,
    yRef,
    zExactRef: zExactRefNative,
    error,
    fValues: fValuesNative
  };
};


/**
 * Ordinary least squares on y vs x = 0..n-1; extrapolate one step to x = n.
 */
export function predictNextLinear(ys) {
  const n = ys.length;
  if (n < 3) throw new Error("Need at least 3 points");

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;
  for (let i = 0; i < n; i++) {
    const x = i;
    const y = ys[i];
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumXX += x * x;
  }
  const denom = n * sumXX - sumX * sumX;
  if (Math.abs(denom) < 1e-12) {
    const mean = sumY / n;
    return { predicted: mean, slope: 0, intercept: mean, rSquared: 0, n };
  }
  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;

  const meanY = sumY / n;
  let ssTot = 0;
  let ssRes = 0;
  for (let i = 0; i < n; i++) {
    const x = i;
    const y = ys[i];
    const yHat = intercept + slope * x;
    ssTot += (y - meanY) ** 2;
    ssRes += (y - yHat) ** 2;
  }
  const rSquared = ssTot < 1e-12 ? 0 : 1 - ssRes / ssTot;

  const xNext = n;
  const predicted = intercept + slope * xNext;

  return { predicted, slope, intercept, rSquared, n };
}

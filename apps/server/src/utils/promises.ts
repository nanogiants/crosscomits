export const promiseAllWithProgressCallback = (proms: PromiseLike<unknown>[], progress_cb: (p: number) => void) => {
  let d = 0;
  for (const p of proms) {
    p.then(() => {
      d++;
      progress_cb(Number(((d * 100) / proms.length).toFixed(0)));
    });
  }
  return Promise.all(proms);
};

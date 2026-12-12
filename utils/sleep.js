export const sleep = (seconds) => new Promise((resolve) => setTimeout(resolve, Number(seconds) * 1000))

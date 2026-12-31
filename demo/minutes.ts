/** Calls at the start of every minute, for a clock that asks for nothing in between. */
export function minutes(call: () => void) {
  setTimeout(
    () => {
      call();
      minutes(call);
    },
    60_050 - (Date.now() % 60_000),
  );
}

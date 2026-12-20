import { screen, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";

/** Anything with `click`: a `userEvent.setup()` instance or the default export. */
type Clicker = { click: UserEvent["click"] };

/**
 * Opens the "Card actions" menu inside `scope` (the card's first one by
 * default) and chooses the item whose name matches `name`.
 */
export async function chooseCardAction(
  user: Clicker,
  scope: HTMLElement,
  name: RegExp,
  index = 0,
) {
  const triggers = within(scope).getAllByRole("button", {
    name: /^card actions for/i,
  });
  await user.click(triggers[index]);
  await user.click(screen.getByRole("menuitem", { name }));
}

/** Opens the "Column actions" menu inside `scope` and chooses an item. */
export async function chooseColumnAction(
  user: Clicker,
  scope: HTMLElement,
  name: RegExp,
) {
  await user.click(
    within(scope).getByRole("button", { name: /^column actions for/i }),
  );
  await user.click(screen.getByRole("menuitem", { name }));
}

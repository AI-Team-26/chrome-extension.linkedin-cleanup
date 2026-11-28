import { greeting } from "./greeting"

export function renderGreeting(): void {
  document.querySelector<HTMLHeadingElement>("#greeting")!.textContent = greeting()
}

renderGreeting()

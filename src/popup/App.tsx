import { Theme } from "@radix-ui/themes";
import "@radix-ui/themes/styles.css";
import StorageBridge from "../components/StorageBridge";

export default function App() {

  return (
  <Theme style={{minHeight: 0}}>
		<StorageBridge />
	</Theme>
  )
}

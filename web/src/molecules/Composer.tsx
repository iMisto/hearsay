import { ArrowUpIcon } from "lucide-react";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupText,
	InputGroupTextarea,
} from "../components/ui/input-group";

/** Where the player types a question. Enter sends; Shift+Enter makes a new line. */
export function Composer({
	value,
	onChange,
	onSend,
	canSend,
	locked,
	maxLength,
	placeholder,
	note,
}: {
	value: string;
	onChange: (value: string) => void;
	onSend: () => void;
	/** False while a reply is on its way; the player may keep typing. */
	canSend: boolean;
	/** True when no more questions can be asked at all. */
	locked: boolean;
	maxLength: number;
	placeholder: string;
	/** The line under the field: how many questions are left, or why it is locked. */
	note: string;
}) {
	const ready = canSend && !locked && value.trim().length > 0;
	const nearLimit = value.length >= maxLength - 40;
	return (
		<form
			className="border-t border-border p-3"
			onSubmit={(event) => {
				event.preventDefault();
				if (ready) onSend();
			}}
		>
			<InputGroup className="h-auto bg-background">
				<InputGroupTextarea
					id="question"
					aria-label="Your question"
					rows={1}
					className="max-h-32 min-h-10 font-sans text-base"
					value={value}
					maxLength={maxLength}
					placeholder={placeholder}
					disabled={locked}
					onChange={(event) => onChange(event.target.value)}
					onKeyDown={(event) => {
						if (
							event.key === "Enter" &&
							!event.shiftKey &&
							!event.nativeEvent.isComposing
						) {
							event.preventDefault();
							if (ready) onSend();
						}
					}}
				/>
				<InputGroupAddon align="block-end">
					<InputGroupText className="text-xs">{note}</InputGroupText>
					{nearLimit ? (
						<InputGroupText className="ml-auto text-xs tabular-nums">
							{value.length}/{maxLength}
						</InputGroupText>
					) : null}
					<InputGroupButton
						type="submit"
						variant="default"
						size="icon-sm"
						className={nearLimit ? "" : "ml-auto"}
						disabled={!ready}
						aria-label="Ask"
					>
						<ArrowUpIcon aria-hidden="true" />
					</InputGroupButton>
				</InputGroupAddon>
			</InputGroup>
		</form>
	);
}

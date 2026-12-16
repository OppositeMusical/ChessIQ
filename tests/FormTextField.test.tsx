import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FormTextField } from "../src/components/common/FormTextField";

describe("FormTextField", () => {
    it("associates the label with the input and shows a hint", () => {
        render(<FormTextField id="username" label="Username" hint="Use your Lichess name" />);

        const input = screen.getByLabelText("Username") as HTMLInputElement;
        expect(input.getAttribute("id")).toBe("username");
        expect(screen.getByText("Use your Lichess name").getAttribute("id")).toBe("username-hint");
        expect(input.getAttribute("aria-describedby")).toBe("username-hint");
        expect(input.getAttribute("aria-invalid")).toBe("false");
    });

    it("shows an error and marks the input invalid", () => {
        render(
            <FormTextField
                id="password"
                label="Password"
                error="Password is required."
            />,
        );

        const input = screen.getByLabelText("Password");
        expect(screen.getByText("Password is required.").getAttribute("id")).toBe("password-error");
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(input.getAttribute("aria-describedby")).toBe("password-error");
    });

    it("shows both error and hint and describes the input with both", () => {
        render(
            <FormTextField
                id="register-password"
                label="Password"
                error="Too short."
                hint="At least 8 characters."
            />,
        );

        const input = screen.getByLabelText("Password");
        expect(screen.getByText("Too short.")).toBeTruthy();
        expect(screen.getByText("At least 8 characters.")).toBeTruthy();
        expect(input.getAttribute("aria-describedby")).toBe(
            "register-password-error register-password-hint",
        );
    });

    it("passes common text field props through", () => {
        let value = "";
        render(
            <FormTextField
                id="email"
                label="Email"
                type="email"
                value={value}
                onChange={(e) => {
                    value = e.target.value;
                }}
                autoComplete="off"
            />,
        );

        const input = screen.getByLabelText("Email") as HTMLInputElement;
        expect(input.type).toBe("email");
        expect(input.autocomplete).toBe("off");

        fireEvent.change(input, { target: { value: "a@b.com" } });
        expect(value).toBe("a@b.com");
    });
});

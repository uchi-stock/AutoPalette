import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { GRADES } from "./data";

const setup = () => ({ user: userEvent.setup(), ...render(<App />) });
const cards = () => screen.getAllByRole("listitem").filter((li) => li.classList.contains("card"));

describe("App 全体", () => {
  it("見出し・4つのタブ・バージョン表示が出て、初期は「探す」で全グレードが並ぶ", () => {
    setup();
    expect(screen.getByRole("heading", { name: "AutoPalette" })).toBeInTheDocument();
    for (const t of ["探す", "登録", "比較", "CSV取込"]) expect(screen.getByRole("button", { name: t })).toBeInTheDocument();
    expect(screen.getByText(/更新日時/)).toBeInTheDocument();
    expect(cards()).toHaveLength(GRADES.length);
  });
});

describe("探す画面", () => {
  it("用途ボタンで絞り込まれ、合致の理由が出る。クリアで元に戻る", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "家族でキャンプ" }));
    const narrowed = cards();
    expect(narrowed.length).toBeGreaterThan(0);
    expect(narrowed.length).toBeLessThan(GRADES.length);
    expect(screen.getAllByText(/合致:/).length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: "条件をクリア" }));
    expect(cards()).toHaveLength(GRADES.length);
  });

  it("数値の入力欄で絞り込める（乗車定員7名以上）", async () => {
    const { user } = setup();
    await user.type(screen.getByLabelText("乗車定員（以上）"), "7");
    const list = cards();
    expect(list.length).toBeGreaterThan(0);
    expect(list.length).toBeLessThan(GRADES.length);
    for (const li of list) expect(li.textContent).toMatch(/定員([7-9])名/);
  });

  it("ボディタイプのチェックで絞り込める", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("checkbox", { name: "SUV" }));
    const list = cards();
    expect(list.length).toBeGreaterThan(0);
    for (const li of list) expect(li.textContent).toContain("SUV");
  });

  it("ひとこと入力は、読み取れた条件を示す。読み取れない文では、その旨を示す", async () => {
    const { user } = setup();
    const button = screen.getByRole("button", { name: "条件にする" });
    expect(button).toBeDisabled();
    await user.type(screen.getByLabelText("ひとことで探す"), "家族4人でキャンプ道具が積める、3〜5年落ちで予算300万");
    await user.click(button);
    expect(screen.getByText(/読み取った条件:/)).toBeInTheDocument();
    await user.clear(screen.getByLabelText("ひとことで探す"));
    await user.type(screen.getByLabelText("ひとことで探す"), "ああああ");
    await user.click(button);
    expect(screen.getByText(/読み取れる条件がありませんでした/)).toBeInTheDocument();
  });

  it("荷室容量が不明な公式の行は、荷室で絞っても残り、「不明」と示される", async () => {
    const { user } = setup();
    await user.type(screen.getByLabelText("荷室容量（以上）"), "400");
    expect(screen.getAllByText(/荷室容量は不明/).length).toBeGreaterThan(0);
  });
});

describe("登録・比較・取込", () => {
  const register = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(screen.getByRole("button", { name: "登録" }));
    await user.type(screen.getByLabelText("掲載の表記"), "トヨタ シエンタ");
    await user.type(screen.getByLabelText("支払総額"), "250");
    await user.type(screen.getByLabelText("走行距離"), "30000");
    await user.type(screen.getByLabelText("初度登録年"), "2023");
  };

  it("必須項目が揃うまで登録できず、揃うと登録され、localStorageに保存される", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "登録" }));
    const add = screen.getByRole("button", { name: "登録する" });
    expect(add).toBeDisabled();
    await register(user);
    expect(screen.getAllByText(/確信度/).length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: "登録する" }));
    expect(screen.getByText("登録済み（1台）")).toBeInTheDocument();
    expect(localStorage.getItem("autopalette.listings")).toContain("250");
  });

  it("価格の更新、掲載終了、削除ができる", async () => {
    const { user } = setup();
    await register(user);
    await user.click(screen.getByRole("button", { name: "登録する" }));
    await user.type(screen.getByLabelText("新しい価格"), "240");
    await user.click(screen.getByRole("button", { name: /価格を更新|更新/ }));
    expect(localStorage.getItem("autopalette.listings")).toContain("240");
    await user.click(screen.getByRole("button", { name: "掲載終了にする" }));
    expect(screen.getByRole("button", { name: "掲載中に戻す" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "削除" }));
    expect(screen.getByText("登録済み（0台）")).toBeInTheDocument();
  });

  it("登録が無いと比較は案内を出し、2台を選ぶと比較表が出る", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "比較" }));
    expect(screen.getByText(/先に「登録」タブ/)).toBeInTheDocument();
    await register(user);
    await user.click(screen.getByRole("button", { name: "登録する" }));
    // 価格などの入力は残るため、2台目は表記だけ入れ直す
    await user.type(screen.getByLabelText("掲載の表記"), "トヨタ ハリアー");
    await user.click(screen.getByRole("button", { name: "登録する" }));
    await user.click(screen.getByRole("button", { name: "比較" }));
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    for (const box of screen.getAllByRole("checkbox")) await user.click(box);
    const table = screen.getByRole("table");
    expect(within(table).getByText("希望条件との合致")).toBeInTheDocument();
    expect(within(table).getAllByText("条件未設定")).toHaveLength(2);
  });

  it("CSVのサンプルを取り込むと、件数が出て登録に反映される", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "CSV取込" }));
    expect(screen.getByRole("button", { name: "取り込む" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "サンプルを入れる" }));
    await user.click(screen.getByRole("button", { name: "取り込む" }));
    expect(screen.getByText(/件を取り込みました/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "登録" }));
    expect(screen.queryByText("登録済み（0台）")).not.toBeInTheDocument();
  });

  it("保存済みの登録は、再表示で復元される", async () => {
    const first = setup();
    await register(first.user);
    await first.user.click(screen.getByRole("button", { name: "登録する" }));
    first.unmount();
    const second = setup();
    await second.user.click(screen.getByRole("button", { name: "登録" }));
    expect(screen.getByText("登録済み（1台）")).toBeInTheDocument();
  });
});
